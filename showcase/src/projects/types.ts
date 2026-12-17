// The projects gallery (ECH-580, projects/README.md): the products the design system applies to, with
// their screens before and after. One manifest per project in projects/<id>.json; the screenshots stay
// outside the repository, in the folder the showcase's server reads (UD_PROJECTS_SHOTS_DIR).

export type ShotTheme = 'light' | 'dark';

/** Where scripts/project-shots.mjs finds a look's screenshots, so a refresh is one command. */
export interface LookSource {
  /** A folder under the screenshots folder, written with forward slashes: "ech527/migrate-2/gatts". */
  dir: string;
  /** Only the files that start with it, and it is cut from the screen's name: "after-". */
  prefix?: string;
  /** Name parts dropped from the screen's name, such as a language: ["en"]. */
  drop?: string[];
  /** Screen names this look writes differently: { "ops-fonts-default": "fontadmin-default" }. */
  rename?: Record<string, string>;
}

/** One state of the project: before, a release it went through, or one of several looks to choose from. */
export interface Look {
  id: string;
  /** What the page calls it: "Before", "v5.0.0", "A. Canevas calme". */
  label: string;
  /** The design system release this look is on, when it is on one. */
  version?: string;
  /** One plain line: what this look is. */
  note?: string;
  source?: LookSource;
}

/** One screenshot: a screen in one look, at one width, in one theme. */
export interface Shot {
  look: string;
  /** The window's width in CSS pixels when it was taken: 1280, 1440 or 375. */
  width: number;
  theme: ShotTheme;
  /** Its path under the screenshots folder, with forward slashes. */
  src: string;
  /** The picture's own size in pixels (a phone shot at 2x is 750 wide). */
  w: number;
  h: number;
}

export interface Screen {
  id: string;
  title: string;
  shots: Shot[];
}

export interface Project {
  id: string;
  name: string;
  /** One plain sentence: what the product is. */
  what: string;
  /** Its repository under WEBDEV. */
  repo?: string;
  profile?: 'operations' | 'presentation';
  /** The design system release the project is on now. */
  version: string;
  /** ECHELON items of its move: ["ECH-573"]. */
  records?: string[];
  /** Where it sits in the list; lower first, then by name. */
  order?: number;
  /** The day its screens were last refreshed, YYYY-MM-DD. */
  updated: string;
  /** before-after: the first look is before, the last is now. looks: several looks to choose between. */
  compare: 'before-after' | 'looks';
  /** The two looks the page compares first: [before, after]. First and last look when absent. */
  pair?: [string, string];
  /** The screen the list's card shows. The first screen when absent. */
  cover?: string;
  looks: Look[];
  screens: Screen[];
}

/** What GET /projects/ lists for each manifest. */
export interface ProjectSummary {
  id: string;
  name: string;
  what?: string;
  version?: string;
  compare?: Project['compare'];
  order?: number;
  screens: number;
  looks: string[];
  /** The card's picture, at the computer width, in the after look. */
  cover?: Shot;
  problems?: string[];
}

export interface ProjectList {
  /** The screenshots folder the server reads. */
  root: string;
  /** false: the folder is not there, so no picture can load. */
  rootFound: boolean;
  projects: ProjectSummary[];
}
