import { TestBed } from '@angular/core/testing';
import { PkmJson } from './pkm-json';

describe('PkmJson', () => {
  let service: PkmJson;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PkmJson);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
