'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { newsApi } from '@/services/newsApi';
import { ErrorMessage, LoadingSpinner } from '@/components/ui';
import { HTMLContent } from '@/components/ui/HTMLContent';
import { NewsCard } from '@/components/medical/NewsCard';
import Link from 'next/link';

export function NewsListPage() {
  const [page, setPage] = useState(1);
  const query = useQuery({ queryKey: ['published-news', page], queryFn: () => newsApi.list({ page, limit: 12 }) });
  return <main className="container mx-auto px-4 py-12">
    <h1 className="text-3xl font-bold mb-8">Tin tức sức khỏe</h1>
    {query.isPending ? <LoadingSpinner /> : query.error ? <ErrorMessage message={query.error.message} /> : <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {query.data.data.map((article) => <NewsCard key={article.id} news={article} />)}
      </div>
      {!query.data.data.length && <p>Chưa có bài viết được xuất bản.</p>}
      <nav aria-label="Phân trang tin tức" className="flex items-center justify-center gap-4 mt-8">
        <button disabled={!query.data.pagination.hasPrev} onClick={() => setPage(page - 1)} className="disabled:opacity-40">Trang trước</button>
        <span aria-live="polite">Trang {page} / {Math.max(1, query.data.pagination.totalPages)}</span>
        <button disabled={!query.data.pagination.hasNext} onClick={() => setPage(page + 1)} className="disabled:opacity-40">Trang sau</button>
      </nav>
    </>}
  </main>;
}

export function NewsDetailPage({ id }: { id: string }) {
  const query = useQuery({ queryKey: ['published-news-detail', id], queryFn: () => newsApi.detail(id) });
  return <main className="container mx-auto max-w-4xl px-4 py-12">
    <Link href="/news" className="text-blue-600">← Tin tức sức khỏe</Link>
    {query.isPending ? <LoadingSpinner /> : query.error ? <ErrorMessage message={query.error.message} /> : <article className="mt-6">
      <h1 className="text-3xl font-bold mb-4">{query.data.title}</h1>
      <p className="text-gray-600 mb-6">{query.data.author} · <time dateTime={query.data.publishedAt}>{new Date(query.data.publishedAt).toLocaleDateString('vi-VN')}</time></p>
      <HTMLContent content={query.data.content} />
    </article>}
  </main>;
}
