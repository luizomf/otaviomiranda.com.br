/**
 * ARQUIVO: post-author.ts
 *
 * O QUE FAZ:
 *   Diz se um post foi escrito pelo Otavio ("Otávio Miranda" ou "Luiz Otávio
 *   Miranda") ou pelo robo que publica as noticias do dia.
 *
 * USADO EM:
 *   - tutoriais.astro (lista so os posts dele)
 *   - [...slug].astro (a busca do site da mais peso aos posts dele)
 */
import type { CollectionEntry } from 'astro:content';

export function isWrittenByOtavio(entry: CollectionEntry<'posts'>): boolean {
  return /(^| )Otávio Miranda$/.test(entry.data.author);
}
