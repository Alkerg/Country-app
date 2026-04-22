import type { Country } from "../interfaces/country.interfaces";
import type { RESTCountry } from "../interfaces/rest-countries.interfaces";

export class CountryMapper{
    static fromRestCountryToCountry(restCountry: RESTCountry): Country{
        return {
            cca2: restCountry.cca2,
            flag: restCountry.flag,
            flagSvg: restCountry.flags.svg,
            name: restCountry.translations['spa'].common ?? 'No spanish name',
            capital: restCountry.capital?.join(','),
            population: restCountry.population,
            region: restCountry.region,
            subRegion: restCountry.subregion
        }
    }

    static fromRestCountriesToCountries(restCountries: RESTCountry[]): Country[]{
        return restCountries.map(this.fromRestCountryToCountry);
    }
}