export interface BaseFields {
  created_at: Date;
  updated_at: Date;
  deleted_at?: Date;
}

export interface TypefaceItem extends BaseFields {
  name: string;
  id: string;
  description: string;
  copyright: string;
  license: string;
  designer: string;
  fontFamily: string;
  version: string; // 版本号
  category: string; // 分类
  tags: string; // 标记
  languages: string; // 包含的语言
}

export interface TypefaceOutput extends TypefaceItem {
  fontSubfamily: string[];
}

export interface TypefaceInput extends TypefaceItem {
  fontSubfamily: string;
  licenseFile?: any;
  fontFile: any;
}

export interface TypefaceFileItemDetail {
  chars: string;
  charsSize: number;
  diff: number;
  name: string;
  size: number;
}

export interface IPageData<T = any> {
  total: number;
  page: number;
  pageTotal: number;
  dataList: T[];
}

export interface IResponseData<T = any> {
  code: number;
  message?: string;
  data?: T;
}

export interface IResponseDataList<T = any> {
  code: number;
  message?: string;
  data?: IPageData<T>;
}

export interface ListTypefaceDto {
  pageData: { page: number; size: number };
  sort?: string;
  keyword?: string;
  tags?: string;
  category?: string;
  variable?: string;
  languages?: string;
}

export class Paging<T> {
  page = 1;
  total = 0;
  pageTotal = 0;
  dataList: T[] = [];
  constructor(items: T[], total: number, page: number, size: number) {
    this.total = total;
    this.page = page;
    this.dataList = items;
    this.pageTotal = Math.ceil(total / size);
  }
}
