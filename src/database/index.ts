import { createClient } from '@supabase/supabase-js'

export class Database {
  static supabaseClient = createClient(import.meta.env.VITE_SUPABASE_URL, import.meta.env.VITE_SUPABASE_KEY);
  static pictures: Blob[] = [];
  static onUpdate: (pictures: Blob[]) => any;

  private static _bucket;
  private static _refetchIntervalDuration = 5000;
  private static _refetchInterval: number | undefined;
  private static _knownObjectCount: number | undefined

  static {
    this._bucket = this.supabaseClient.storage.from('pictures')
    this._createRefetchInterval();
    this.fetchPictures();
  }


  static async getPictureCount() {
    const { data } = await this._bucket.list();
    return data?.length;
  }

  static async fetchPictures() {
    const { data, error } = await this._bucket.list();
    if (error) return this._onError(error);

    const downloadPromises = data.map(file => this.download(file.name));
    const pictureList = await Promise.all(downloadPromises);
    this.pictures = pictureList.filter(picture => !!picture)

    return this.pictures;
  }

  static async download(name: string) {
    const { data, error } = await this._bucket.download(name);
    if (error) return this._onError(error);

    return data;
  }


  private static async _createRefetchInterval() {
    clearInterval(this._refetchInterval);
    this._knownObjectCount = await this.getPictureCount();

    this._refetchInterval = setInterval(async () => {
      const newCount = await this.getPictureCount();
      console.log(newCount)

      if (newCount !== this._knownObjectCount) {
        console.warn('The number of element in the fetched list has changed')
        this.fetchPictures().then(() => this.onUpdate?.(this.pictures));
      }

      this._knownObjectCount = newCount;

    }, this._refetchIntervalDuration);
  }

  private static _onError(error: any) {
    console.error('Got error while manipulating database:\n' + error.message);
    console.error(error.stack);
    return null
  }
} 