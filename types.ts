
export type Constituency = 
  | 'NORTH_INDIA' 
  | 'SOUTH_INDIA' 
  | 'EAST_INDIA' 
  | 'WEST_INDIA' 
  | 'CENTRAL_INDIA' 
  | 'NORTHEAST_INDIA';

export enum PollStatus {
  UPCOMING = 'UPCOMING',
  LIVE = 'LIVE',
  ENDED = 'ENDED'
}

export interface Voter {
  id: string;
  name: string;
  age: number;
  dob: string;
  gender: string;
  fatherName: string;
  constituency: Constituency;
  hasVoted: boolean;
}

export interface Candidate {
  id: string;
  name: string;
  party: string;
  logo?: string;
  constituency: Constituency;
  voteCount: number;
}

export enum ViewMode {
  DASHBOARD = 'DASHBOARD',
  CODEBASE = 'CODEBASE',
  VIVA_AI = 'VIVA_AI'
}

export interface TerminalLine {
  text: string;
  type: 'input' | 'output' | 'error' | 'success' | 'header' | 'kernel';
}

export interface GroundingChunk {
  web?: {
    uri?: string;
    title?: string;
  };
}
