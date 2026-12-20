export type Card = {
  id: number;
  board_id: number;
  column_id: number;
  title: string;
  content: string | null;
  color: string | null;
  sort_index: number;
  is_archived: boolean;
};
