export interface TreeNodeData {
  id: string;
  name: string;
  children?: TreeNodeData[];
  isExpanded?: boolean;
  isLoading?: boolean;
  hasLazyLoaded?: boolean;
}

export interface TreeViewProps {
  data: TreeNodeData[];
  onNodeChange?: (nodes: TreeNodeData[]) => void;
  onLazyLoad?: (nodeId: string) => Promise<TreeNodeData[]>;
}