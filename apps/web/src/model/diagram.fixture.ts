import { item, uid } from './diagram';
import type { Document } from './diagram';

export function exampleDiagram(): Document {
  const client = item('client', 80, 170),
    server = item('server', 420, 170),
    db = item('database', 740, 170);
  const a = item('boundary', 40, 90),
    b = item('boundary', 380, 90);
  a.label = 'Client';
  a.size.width = 260;
  b.label = 'Backend';
  b.size.width = 580;
  client.boundaryId = a.id;
  server.boundaryId = b.id;
  db.boundaryId = b.id;
  return {
    version: 1,
    id: uid(),
    name: 'A simple architecture',
    nodes: [a, b, client, server, db],
    edges: [
      [client, server],
      [server, db],
    ].map(([s, t]) => ({
      id: uid(),
      source: s.id,
      target: t.id,
      sourceHandle: 'out',
      targetHandle: 'in',
      label: '',
    })),
  };
}
