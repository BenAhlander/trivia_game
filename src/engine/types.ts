export type Difficulty = 1 | 2 | 3;

export type CategoryId =
  | 'pop-culture'
  | 'science'
  | 'geography'
  | 'sports'
  | 'art-literature'
  | 'history';

/** 'all' = All Mixed (every category pooled together). */
export type PoolId = CategoryId | 'all';

export interface Question {
  id: string;
  difficulty: Difficulty;
  text: string;
  options: string[];
  correctIndex: number;
  /** Set when questions are pooled across categories (All Mixed / Daily). */
  category?: CategoryId;
}

export interface QuestionFile {
  category: CategoryId;
  questions: Question[];
}
