/**
 * <EventList> · contenido del <ol id="event-list">: una tarjeta por evento.
 */
import { html } from '../lib/html.js';
import { EventCard } from './EventCard.js';

export const EventList = eventos => html`${eventos.map(EventCard)}`;
