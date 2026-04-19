declare module 'cli-table3' {
  interface TableOptions {
    head?: string[];
    colAligns?: Array<'left' | 'right' | 'center'>;
    chars?: Record<string, string>;
    style?: {
      head?: string[];
      border?: string[];
      'padding-left'?: number;
      'padding-right'?: number;
    };
    wordWrap?: boolean;
  }

  class Table {
    constructor(options?: TableOptions);
    push(...rows: Array<string[] | Record<string, string>>): number;
    toString(): string;
  }

  export default Table;
}
