
export interface TACInstruction {
  result: string;
  op: string;
  arg1: string;
  arg2: string;
}

export interface DAGNode {
  id: string;
  value: string;
  children: string[]; // IDs of children
  labels: string[]; // Variables pointing to this node
  isOperator: boolean;
}

export interface ProcessStats {
  totalInstructions: number;
  subexpressionsEliminated: number;
  nodeCount: number;
  uniqueIdentifers: number;
}

export interface ProcessResult {
  tac: TACInstruction[];
  dagNodes: DAGNode[];
  optimizations: string[];
  stats: ProcessStats;
}

export function processCode(input: string): ProcessResult {
  const lines = input.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const tac: TACInstruction[] = [];
  const dagNodes: DAGNode[] = [];
  const optimizations: string[] = [];
  
  // Map of (op + arg1 + arg2) to existing node ID
  const valueTable: Map<string, string> = new Map();
  // Map of variable name to current node ID
  const variableTable: Map<string, string> = new Map();
  // Counter for temp variables and node IDs
  let tempCounter = 1;
  let nodeCounter = 1;
  let cseCount = 0;

  function getOrCreateLeaf(value: string): string {
    // If it's a variable and we already have a node for it, use it
    if (variableTable.has(value)) {
        return variableTable.get(value)!;
    }

    // Try to find if a leaf with this exact constant/variable literal exists
    const existingNode = dagNodes.find(n => n.value === value && !n.isOperator);
    if (existingNode) return existingNode.id;
    
    // Create new leaf
    const id = `node_${nodeCounter++}`;
    dagNodes.push({
      id,
      value,
      children: [],
      labels: [],
      isOperator: false
    });
    return id;
  }

  for (const line of lines) {
    const parts = line.split('=').map(s => s.trim());
    if (parts.length < 2) continue;
    
    const lhs = parts[0];
    const rhs = parts.slice(1).join('='); // handle a = b = c maybe

    const tokens = rhs.split(/([+\-*/])/).map(t => t.trim());
    
    let lastResult: string | null = null;
    let lastNodeId: string | null = null;

    // Process expression
    if (tokens.length > 1) {
        for (let i = 0; i < tokens.length; i++) {
            const token = tokens[i];
            if (['+', '-', '*', '/'].includes(token)) {
                const op = token;
                const arg1 = lastResult || tokens[i-1];
                const arg2 = tokens[i+1];
                
                // Get node IDs for arguments
                const arg1Node = lastNodeId || getOrCreateLeaf(arg1);
                const arg2Node = getOrCreateLeaf(arg2);
                
                const signature = `${op}(${arg1Node},${arg2Node})`;
                let currentNodeId: string;

                if (valueTable.has(signature)) {
                    currentNodeId = valueTable.get(signature)!;
                    cseCount++;
                    optimizations.push(`CSE: Reusing Node for ${arg1} ${op} ${arg2}`);
                    const tempName = `t${tempCounter++}`;
                    tac.push({ result: tempName, op, arg1, arg2 });
                    lastResult = tempName;
                    lastNodeId = currentNodeId;
                } else {
                    const tempName = `t${tempCounter++}`;
                    tac.push({ result: tempName, op, arg1, arg2 });
                    
                    currentNodeId = `node_${nodeCounter++}`;
                    dagNodes.push({
                        id: currentNodeId,
                        value: op,
                        children: [arg1Node, arg2Node],
                        labels: [],
                        isOperator: true
                    });
                    valueTable.set(signature, currentNodeId);
                    lastResult = tempName;
                    lastNodeId = currentNodeId;
                }
                i++; // skip next operand
            }
        }
    } else {
        // Simple assignment: a = 5 or a = b
        const src = tokens[0];
        const srcNodeId = getOrCreateLeaf(src);
        lastNodeId = srcNodeId;
        tac.push({ result: lhs, op: '=', arg1: src, arg2: '' });
    }

    // Handle Variable Assignment/Reassignment
    if (lastNodeId) {
        // Remove label from any other node if it was reassigned
        dagNodes.forEach(n => {
            n.labels = n.labels.filter(l => l !== lhs);
        });

        const node = dagNodes.find(n => n.id === lastNodeId);
        if (node && !node.labels.includes(lhs)) {
            node.labels.push(lhs);
        }
        variableTable.set(lhs, lastNodeId);
    }
  }

  if (optimizations.length === 0) {
    optimizations.push("No common subexpression found.");
  }

  const ids = new Set<string>();

  lines.forEach(line => {
    const matches = line.match(/[a-zA-Z_][a-zA-Z0-9_]*/g);
    matches?.forEach(v => ids.add(v));
  });

  const stats: ProcessStats = {
    totalInstructions: tac.length,
    subexpressionsEliminated: cseCount,
    nodeCount: dagNodes.length,
    uniqueIdentifers: ids.size
  };

  return { tac, dagNodes, optimizations, stats };
}
