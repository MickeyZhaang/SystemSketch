import type { Node } from '@xyflow/react';
import type { Document } from '../model/diagram';

export function renderNodes(document: Document): Node[] {
  const index = new Map(document.nodes.map((item) => [item.id, item]));
  const ordered = [
    ...document.nodes.filter((item) => item.type === 'boundary'),
    ...document.nodes.filter((item) => item.type !== 'boundary'),
  ];
  return ordered.map((item) => {
    const parent = item.boundaryId ? index.get(item.boundaryId) : undefined;
    return {
      id: item.id,
      type: 'element',
      position: {
        x: item.position.x - (parent?.position.x ?? 0),
        y: item.position.y - (parent?.position.y ?? 0),
      },
      parentId: parent?.id,
      data: { item },
      style: { width: item.size.width, height: item.size.height },
      zIndex: item.type === 'boundary' ? -1 : 1,
    };
  });
}

export function capture(document: Document, nodes: Node[]): Document {
  const index = new Map(nodes.map((node) => [node.id, node]));
  return {
    ...document,
    nodes: document.nodes.map((item) => {
      const node = index.get(item.id);
      if (!node) return item;
      const parent = node.parentId ? index.get(node.parentId) : undefined;
      return {
        ...item,
        position: {
          x: node.position.x + (parent?.position.x ?? 0),
          y: node.position.y + (parent?.position.y ?? 0),
        },
        size: {
          width:
            node.measured?.width ??
            Number(node.style?.width ?? item.size.width),
          height:
            node.measured?.height ??
            Number(node.style?.height ?? item.size.height),
        },
      };
    }),
  };
}
