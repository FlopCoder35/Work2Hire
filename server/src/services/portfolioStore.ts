import type { PortfolioDocument } from '../types/portfolio.js';

export interface StoredPortfolioRecord {
  id: string;
  createdAt: number;
  portfolio: PortfolioDocument;
  staticHtml: string;
}

const MAX_ITEMS = 60;

class InMemoryPortfolioStore {
  private readonly records = new Map<string, StoredPortfolioRecord>();

  save(record: StoredPortfolioRecord): void {
    if (this.records.has(record.id)) {
      this.records.delete(record.id);
    }
    this.records.set(record.id, record);

    while (this.records.size > MAX_ITEMS) {
      const oldestKey = this.records.keys().next().value;
      if (oldestKey) {
        this.records.delete(oldestKey);
      } else {
        break;
      }
    }
  }

  get(id: string): StoredPortfolioRecord | undefined {
    const existing = this.records.get(id);
    if (!existing) return undefined;
    // Refresh insertion order for LRU eviction.
    this.records.delete(id);
    this.records.set(id, existing);
    return existing;
  }

  count(): number {
    return this.records.size;
  }
}

export const portfolioStore = new InMemoryPortfolioStore();
