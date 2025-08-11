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
