export type TabId = 'need-rescue' | 'active' | 'mechanics' | 'history';

export interface TabConfig {
  id: TabId;
  label: string;
  count: number;
  icon?: React.ReactNode;
}