'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Forum } from '@prisma/client';

export function ForumList() {
  const [forums, setForums] = useState<Forum[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchForums() {
      try {
        const response = await fetch('/api/forums');
        if (response.ok) {
          const data = await response.json();
          setForums(data);
        }
      } catch (error) {
        console.error('Failed to fetch forums', error);
      }
      setLoading(false);
    }

    fetchForums();
  }, []);

  if (loading) {
    return <div>Loading forums...</div>;
  }

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {forums.map((forum) => (
        <Link href={`/forums/${forum.id}`} key={forum.id}>
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle>{forum.name}</CardTitle>
              {forum.description && <CardDescription>{forum.description}</CardDescription>}
            </CardHeader>
          </Card>
        </Link>
      ))}
    </div>
  );
}
