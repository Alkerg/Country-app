import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { ComponentFactoryResolver, inject, Injectable } from "@angular/core";
import type { RESTCountry } from "../interfaces/rest-countries.interfaces";
import { CountryMapper } from "../mappers/country.mapper";
import { catchError, delay, map, of, tap, throwError } from "rxjs";
import { Country } from "../interfaces/country.interfaces";

const API_URL = 'https://restcountries.com/v3.1'

@Injectable({
    providedIn: 'root'
})
export class CountryService {
    private http = inject(HttpClient);
    private queryCacheCapital = new Map<string, Country[]>();
    private queryCacheCountry = new Map<string, Country[]>();
    private queryCacheRegion = new Map<string, Country[]>();

    searchByCapital(query: string){
        query = query.toLowerCase();

        if(this.queryCacheCapital.has(query)){
            return of(this.queryCacheCapital.get(query) ?? []);
        }
    
        return this.http.get<RESTCountry[]>(`${API_URL}/capital/${query}`).pipe(
            map((countries) => CountryMapper.fromRestCountriesToCountries(countries)),
            tap(countries => this.queryCacheCapital.set(query, countries)),
            catchError((error: HttpErrorResponse) => {
                if (error.status === 404) {
                    return of([]);
                }

                console.log('Error en la petición HTTP', error);
                return throwError(() => new Error('Error al buscar países por capital'));
            })
        );
        
    }

    searchByCountry(query: string){
        query = query.toLowerCase();

        if(this.queryCacheCountry.has(query)){
            return of(this.queryCacheCountry.get(query) ?? []);
        }

        console.log('Haciendo petición HTTP para ', query);


        return this.http.get<RESTCountry[]>(`${API_URL}/name/${query}`).pipe(
            map((countries) => CountryMapper.fromRestCountriesToCountries(countries)),
            tap(countries => this.queryCacheCountry.set(query, countries)),
            catchError((error: HttpErrorResponse) => {
                if (error.status === 404) {
                    return of([]);
                }

                console.log('Error en la petición HTTP', error);
                return throwError(() => new Error('Error al buscar países por nombre'));
            })
        );

    }

    searchCountryByAlphaCode(code: string){
        const url = `${API_URL}/alpha/${code}`;

        return this.http.get<RESTCountry[]>(url).pipe(
            map((countries) => CountryMapper.fromRestCountriesToCountries(countries)),
            map(countries => countries.at(0)),

            catchError(error => {
                console.log('Error en la petición HTTP', error);
                return throwError(() => new Error(`No se pudo encontrar un país con el código ${code}`))
            })
        );

    }

    searchByRegion(region: string){
        const url = `${API_URL}/region/${region}`;

        if(this.queryCacheRegion.has(region)){
            return of(this.queryCacheRegion.get(region) ?? []);
        }

        return this.http.get<RESTCountry[]>(url).pipe(
            map((countries) => CountryMapper.fromRestCountriesToCountries(countries)),
            tap(countries => this.queryCacheRegion.set(region, countries)),
            catchError(error => {
                if (error.status === 404) {
                    return of([]);
                }

                console.log('Error en la petición HTTP', error);
                return throwError(() => new Error(`No se pudo encontrar países en la región ${region}`))
            })
        );
    }


}