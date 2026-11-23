export type DevlogEntry = {
  id: string;
  title: string;
  content: string;
  tags: string[];
  createdAt: string;
};

// nextCursor só vem quando há mais páginas (GET /devlog/entries?cursor=...).
export type DevlogEntriesResponse = { entries: DevlogEntry[]; nextCursor?: string };

export type CreateDevlogRequest = {
  title: string;
  content: string;
  tags?: string[];
};

export type CreateDevlogResponse = { entry: DevlogEntry };
