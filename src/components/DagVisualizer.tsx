
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { DAGNode } from '../lib/compiler';

interface Props {
  nodes: DAGNode[];
}

const DagVisualizer: React.FC<Props> = ({ nodes }) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || nodes.length === 0) return;

    const svg = d3.select(svgRef.current);
    svg.selectAll("*").remove();

    const width = 600;
    const height = 600;
    const margin = { top: 40, right: 40, bottom: 40, left: 40 };

    const g = svg.append("g");

    // Add zoom behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.1, 4])
      .on("zoom", (event) => {
        g.attr("transform", event.transform);
      });

    svg.call(zoom);

    // Prepare node and link data (deep copy to avoid D3 mutating React state)
    const simulationNodes = nodes.map(n => ({ ...n, labels: [...n.labels], children: [...n.children] }));
    const links: any[] = [];
    simulationNodes.forEach(node => {
      node.children.forEach(childId => {
        links.push({ source: node.id, target: childId });
      });
    });

    // D3 force simulation
    const simulation = d3.forceSimulation(simulationNodes as any)
      .force("link", d3.forceLink(links).id((d: any) => d.id).distance(100))
      .force("charge", d3.forceManyBody().strength(-400))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collision", d3.forceCollide().radius(50));

    // Arrow marker
    svg.append("defs").append("marker")
      .attr("id", "arrowhead")
      .attr("viewBox", "-0 -5 10 10")
      .attr("refX", 25)
      .attr("refY", 0)
      .attr("orient", "auto")
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("xoverflow", "visible")
      .append("svg:path")
      .attr("d", "M 0,-5 L 10 ,0 L 0,5")
      .attr("fill", "#64748b")
      .style("stroke", "none");

    const link = g.append("g")
      .attr("class", "links")
      .selectAll("line")
      .data(links)
      .enter().append("line")
      .attr("stroke", "#94a3b8")
      .attr("stroke-width", 2)
      .attr("marker-end", "url(#arrowhead)");

    const node = g.append("g")
      .attr("class", "nodes")
      .selectAll("g")
      .data(simulationNodes)
      .enter().append("g")
      .style("cursor", "grab");

    // Add drag behavior to nodes
    const drag = d3.drag<any, any>()
      .on("start", (event, d) => {
        if (!event.active) simulation.alphaTarget(0.3).restart();
        d.fx = d.x;
        d.fy = d.y;
      })
      .on("drag", (event, d) => {
        d.fx = event.x;
        d.fy = event.y;
      })
      .on("end", (event, d) => {
        if (!event.active) simulation.alphaTarget(0);
        d.fx = null;
        d.fy = null;
      });

    node.call(drag as any);

    node.append("rect")
      .attr("x", -30)
      .attr("y", -30)
      .attr("width", 60)
      .attr("height", 60)
      .attr("rx", 8)
      .attr("fill", (d: DAGNode) => d.isOperator ? "#020617" : "#ffffff")
      .attr("stroke", "#0f172a")
      .attr("stroke-width", (d: DAGNode) => d.isOperator ? 2 : 4)
      .attr("class", "shadow-sm");

    node.append("text")
      .attr("dy", -8)
      .attr("text-anchor", "middle")
      .attr("fill", (d: DAGNode) => d.isOperator ? "rgba(255,255,255,0.7)" : "rgba(15,23,42,0.5)")
      .attr("font-size", "8px")
      .attr("font-weight", "black")
      .attr("text-transform", "uppercase")
      .text((d: DAGNode) => d.isOperator ? `Node ${d.id.split('_')[1]}` : `Leaf ${d.id.split('_')[1]}`);

    node.append("text")
      .attr("dy", 12)
      .attr("text-anchor", "middle")
      .attr("fill", (d: DAGNode) => d.isOperator ? "#ffffff" : "#0f172a")
      .attr("font-size", "16px")
      .attr("font-weight", "black")
      .attr("font-family", "monospace")
      .text((d: DAGNode) => d.value);

    // Labels for variables pointing to the node
    node.filter((d: DAGNode) => d.labels.length > 0)
      .append("rect")
      .attr("x", 35)
      .attr("y", -30)
      .attr("width", (d: DAGNode) => d.labels.join(", ").length * 8 + 20)
      .attr("height", 24)
      .attr("rx", 4)
      .attr("fill", "#ecfdf5")
      .attr("stroke", "#10b981")
      .attr("stroke-width", 1);

    node.filter((d: DAGNode) => d.labels.length > 0)
      .append("text")
      .attr("x", 45)
      .attr("y", -14)
      .attr("fill", "#047857")
      .attr("font-size", "10px")
      .attr("font-weight", "bold")
      .text((d: DAGNode) => d.labels.join(", "));

    simulation.on("tick", () => {
      link
        .attr("x1", (d: any) => d.source.x)
        .attr("y1", (d: any) => d.source.y)
        .attr("x2", (d: any) => d.target.x)
        .attr("y2", (d: any) => d.target.y);

      node
        .attr("transform", (d: any) => `translate(${d.x},${d.y})`);
    });

  }, [nodes]);

  return (
    <div className="w-full h-full bg-white overflow-hidden">
      <svg ref={svgRef} className="w-full h-full" viewBox="0 0 600 600" />
    </div>
  );
};

export default DagVisualizer;
