// The fields of Paperclip's OrgNode (ui/src/api/agents.ts) that its chart layout reads.
export interface OrgNode {
  id: string;
  name: string;
  role: string;
  status: string;
  reports: OrgNode[];
}
