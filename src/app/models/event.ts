export type EventType = 'accidente' | 'delito';

export interface EventInit {
  id: string;
  tipo: EventType;
  subtipo: string;
  descripcion: string;
  calle: string;
  altura?: number;
  entrecalle1?: string;
  entrecalle2?: string;
  fechaHora: Date;
}

export class Event implements EventInit {
  id: string;
  tipo: EventType;
  subtipo: string;
  descripcion: string;
  calle: string;
  altura?: number;
  entrecalle1?: string;
  entrecalle2?: string;
  fechaHora: Date;

  constructor(init: EventInit) {
    this.id = init.id;
    this.tipo = init.tipo;
    this.subtipo = init.subtipo;
    this.descripcion = init.descripcion;
    this.calle = init.calle;
    this.altura = init.altura;
    this.entrecalle1 = init.entrecalle1;
    this.entrecalle2 = init.entrecalle2;
    this.fechaHora = init.fechaHora;
  }
}
