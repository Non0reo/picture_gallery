import { createClient } from '@supabase/supabase-js'

export class Database {
  static supabaseClient = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);
  private static _bucket;

  static {
    this._bucket = this.supabaseClient.storage.from('pictures')
    console.log(this._bucket)
  }


  static async getAllPictures() {
    const { data, error } = await this._bucket.list();
    if (error) return this._onError(error);

    // const downloadPromises = data?.map(file => new Promise<Blob>((resolve) => resolve(this.download(file.name)) ))
    const downloadPromises = data.map(file => this.download(file.name));
    const pictureList = await Promise.all(downloadPromises);

    return pictureList;
  }

  static async download(name: string) {
    const { data, error } = await this._bucket.download(name);
    if (error) return this._onError(error);

    return data;
  }

  private static _onError(error: any) {
    console.error('Got error while manipulating database:\n' + error.message);
    console.error(error.stack);
    return null
  }
} 