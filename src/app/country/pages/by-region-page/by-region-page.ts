import { Component, effect, inject, linkedSignal, signal } from '@angular/core';
import { SearchInput } from "../../components/search-input/search-input";
import { CountryList } from "../../components/country-list/country-list";
import { Region } from '../../interfaces/country.interfaces';
import { CountryService } from '../../services/country.service';
import { rxResource } from '@angular/core/rxjs-interop';
import { of } from 'rxjs';
import { ActivatedRoute, Router } from '@angular/router';


function validateQueryParam(queryParam: string): Region{
  queryParam = queryParam.toLowerCase();
  const validRegions: Record<string, Region> = {
    'frica': 'Africa',
    'americas': 'Americas',
    'asia': 'Asia',
    'europe': 'Europe',
    'oceania': 'Oceania',
    'antarctic': 'Antarctic',
  };

  return validRegions[queryParam] ?? 'Americas';
}

@Component({
  selector: 'app-by-region-page',
  imports: [CountryList],
  templateUrl: './by-region-page.html',
})
export class ByRegionPage {

  public regions: Region[] = [
    'Africa',
    'Americas',
    'Asia',
    'Europe',
    'Oceania',
    'Antarctic',
  ];

  countryService = inject(CountryService);
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);

  queryParam = (this.activatedRoute.snapshot.queryParamMap.get('region') ?? '') as Region;

  selectedRegion = linkedSignal<Region>(() => validateQueryParam(this.queryParam));
  
  selectRegion(region: Region){
    this.selectedRegion.set(region);
  }

  printRegion = effect(() => {
    console.log('La región seleccionada es ', this.selectedRegion());
  })

  countryResource = rxResource({

    params: () => ({ query: this.selectedRegion() }),
    stream: ( {params} ) => {
      if(!params.query) return of([]);

      this.router.navigate(['/country/by-region'], {
          queryParams:{
            region: params.query
          }
        })

      return this.countryService.searchByRegion(params.query);
    }

  });
  
  
}
