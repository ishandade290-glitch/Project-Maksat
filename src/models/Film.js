class Film {
    #price;
  
    constructor(id, title, price, poster) {
      this.id = id;
      this.title = title;
      this.#price = price;
      this.poster = poster;
    }
  
    get price() {
      return this.#price;
    }
  
    set price(newPrice) {
      if (newPrice < 0) throw new Error("Цена не может быть отрицательной");
      this.#price = newPrice;
    }
  
    static fromJSON(json) {
      return new Film(json.id, json.title, json.price, json.poster);
    }
  
    toJSON() {
      return {
        id: this.id,
        title: this.title,
        price: this.#price,
        poster: this.poster
      };
    }
  }
  
  module.exports = Film;
  