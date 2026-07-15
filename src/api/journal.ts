import { apiClient } from './client';
import type { ApiResponse, JournalEntry, JournalEntryRequest } from '../types';

// GET /journal — all entries for the authenticated user
export async function getAllEntries(): Promise<JournalEntry[]> {
  try {
    const res = await apiClient.get<ApiResponse<JournalEntry[]>>('/journal');
    return res.data.data ?? [];
  } catch (err: any) {
    // Backend returns 404 when the user has zero entries — treat as an empty list, not an error.
    if (err?.response?.status === 404) return [];
    throw err;
  }
}

// POST /journal — create a new entry (backend stamps `date` as the current server time)
export async function createEntry(payload: JournalEntryRequest): Promise<JournalEntry> {
  const res = await apiClient.post<ApiResponse<JournalEntry>>('/journal', payload);
  if (!res.data.data) throw new Error(res.data.message || 'Could not create entry');
  return res.data.data;
}

// PUT /journal/id/{id} — update an existing entry
export async function updateEntry(id: number, payload: JournalEntryRequest): Promise<JournalEntry> {
  const res = await apiClient.put<ApiResponse<JournalEntry>>(`/journal/id/${id}`, payload);
  if (!res.data.data) throw new Error(res.data.message || 'Could not update entry');
  return res.data.data;
}

// DELETE /journal/id/{id} — delete an entry
export async function deleteEntry(id: number): Promise<void> {
  await apiClient.delete<ApiResponse<void>>(`/journal/id/${id}`);
}

export async function downloadEntryPdf(id: number, title: string): Promise<void> {
  try {
    const res = await apiClient.get(`/journal/id/${id}/pdf`, { responseType: 'blob' });

    // Ensure we have a Blob. If res.data is already a Blob (typical Axios behavior with responseType: 'blob'),
    // we use it directly. Otherwise, wrap it to avoid double-wrapping issues.
    const blob = res.data instanceof Blob ? res.data : new Blob([res.data], { type: 'application/pdf' });

    const url = window.URL.createObjectURL(blob);
    const safeTitle = title.trim().replace(/[^a-z0-9\-_]+/gi, '_').slice(0, 60) || 'journal_entry';
    const link = document.createElement('a');
    link.href = url;
    link.download = `${safeTitle}.pdf`;

    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (err: any) {
    // With responseType: 'blob', error bodies also arrive as a Blob — unwrap JSON error messages if present.
    const data = err?.response?.data;
    if (data instanceof Blob && data.type.includes('json')) {
      const text = await data.text();
      try {
        const parsed = JSON.parse(text);
        throw new Error(parsed.message || 'Could not generate PDF');
      } catch {
        throw new Error('Could not generate PDF');
      }
    } else if (data && typeof data === 'object') {
      const parsed = data as any;
      if (parsed.message) {
        throw new Error(parsed.message);
      }
    }
    throw err;
  }
}
