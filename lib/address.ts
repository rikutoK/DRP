export class Address {
  street: string
  city: string
  postcode: string
  country: string
  latitude?: number
  longitude?: number

  constructor(street: string, city: string, postcode: string, country: string, latitude?: number, longitude?: number) {
    this.street = street
    this.city = city
    this.postcode = postcode
    this.country = country
    this.latitude = latitude
    this.longitude = longitude
  }

  getFullAddress(): string {
    return `${this.street}, ${this.city}, ${this.postcode}, ${this.country}`
  }
}
