// Storage for auto-generated debate topics, one JSON file.
import fs from 'node:fs';
import path from 'node:path';
import { CATS, parseTopic } from './catalog.mjs';

const SUB_IDS = new Set(CATS.flatMap(cat => cat.subs.map(sub => sub.id)));

// The whole file is sent on every page load and grows by itself, so each
// sub-category keeps only its most recent topics.
const KEEP = 20;

/** @returns {Record<string, object[]>} sub-category id → topics */
export function readTopics(file) {
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : {};
}

/**
 * Add a topic, unless that sub-category already has one with the same title.
 * @returns {object | null} the topic as stored, or null when it isn't valid
 */
export function addTopic(file, subId, raw) {
  const topic = parseTopic(raw);
  if (!topic || !SUB_IDS.has(subId)) return null;

  const all = readTopics(file);
  const topics = all[subId] || [];
  if (topics.some(t => t.title.toLowerCase() === topic.title.toLowerCase())) return topic;
  all[subId] = [...topics, topic].slice(-KEEP);

  // Write beside the file, then swap: a crash halfway leaves the old one intact.
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(`${file}.tmp`, JSON.stringify(all, null, 2));
  fs.renameSync(`${file}.tmp`, file);
  return topic;
}
