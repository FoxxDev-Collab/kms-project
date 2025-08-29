'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { SpaceForm } from '@/components/spaces/space-form';
import { toast } from 'sonner';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { MoreHorizontal } from 'lucide-react';

interface Space {
  id: string;
  key: string;
  name: string;
  description: string | null;
}

export default function SpacesPage() {
  const [spaces, setSpaces] = useState<Space[]>([]);
  const [filteredSpaces, setFilteredSpaces] = useState<Space[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedSpace, setSelectedSpace] = useState<Space | undefined>(undefined);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    async function fetchSpaces() {
      try {
        const res = await fetch('/api/spaces');
        if (res.ok) {
          const data = await res.json();
          setSpaces(data);
          setFilteredSpaces(data);
        } else {
          toast.error('Failed to fetch spaces.');
        }
      } catch (error) {
        toast.error('An error occurred while fetching spaces.');
      }
    }
    fetchSpaces();
  }, []);

  useEffect(() => {
    setFilteredSpaces(
      spaces.filter(
        (s) =>
          s.name.toLowerCase().includes(filter.toLowerCase()) ||
          s.key.toLowerCase().includes(filter.toLowerCase())
      )
    );
  }, [filter, spaces]);

  const handleSave = (savedSpace: Space) => {
    if (selectedSpace) {
      setSpaces(spaces.map((s) => (s.id === savedSpace.id ? savedSpace : s)));
    } else {
      setSpaces([...spaces, savedSpace]);
    }
    setIsFormOpen(false);
    setSelectedSpace(undefined);
  };

  const handleDelete = async (spaceId: string) => {
    const promise = () => new Promise(async (resolve, reject) => {
      const res = await fetch(`/api/spaces/${spaceId}`, { method: 'DELETE' });
      if (res.ok) {
        setSpaces(spaces.filter((s) => s.id !== spaceId));
        resolve('Space deleted');
      } else {
        const error = await res.json();
        reject(error);
      }
    });

    toast.promise(promise, {
      loading: 'Deleting space...',
      success: 'Space deleted successfully!',
      error: (err) => err.error || 'Failed to delete space.',
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight">Spaces</h1>
        <Button size="sm" variant="default" onClick={() => {
          setSelectedSpace(undefined);
          setIsFormOpen(true);
        }}>
          New Space
        </Button>
      </div>

      <div className="flex items-center gap-3">
        <Input
          placeholder="Filter spaces…"
          className="max-w-sm"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        />
      </div>

      <Separator />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {filteredSpaces.map((s) => (
          <Card key={s.id} className="hover:shadow-sm transition-shadow">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">
                <Link href={`/spaces/${s.id}`} className="hover:underline">
                  {s.name}
                </Link>
              </CardTitle>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-8 w-8 p-0">
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={() => {
                    setSelectedSpace(s);
                    setIsFormOpen(true);
                  }}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => handleDelete(s.id)} className="text-red-600">
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground">Key: {s.key}</p>
              <p className="text-sm text-muted-foreground">{s.description ?? ''}</p>
            </CardContent>
          </Card>
        ))}
      </div>
      
      <SpaceForm 
        isOpen={isFormOpen} 
        onClose={() => setIsFormOpen(false)} 
        onSave={handleSave} 
        space={selectedSpace}
      />
    </div>
  );
}
