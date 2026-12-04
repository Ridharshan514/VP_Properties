import { useCallback, useState } from 'react';
import { GripVertical, Plus, Star, Upload, X } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
  sortableKeyboardCoordinates,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export interface PropertyImage {
  id?: string;
  file?: File;
  preview: string;
  is_primary: boolean;
}

interface ImagesManagerProps {
  images: PropertyImage[];
  onChange: (images: PropertyImage[]) => void;
}

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const buildId = (img: PropertyImage, index: number) =>
  img.id ?? `${img.preview}-${index}`;

interface SortableImageProps {
  id: string;
  image: PropertyImage;
  index: number;
  onSetPrimary: () => void;
  onRemove: () => void;
}

function SortableImage({ id, image, index, onSetPrimary, onRemove }: SortableImageProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        'group relative aspect-square overflow-hidden rounded-lg border-2 bg-muted',
        image.is_primary ? 'border-gold' : 'border-transparent',
        isDragging && 'opacity-80 ring-2 ring-gold shadow-lg'
      )}
    >
      <img
        src={image.preview}
        alt={`Property ${index + 1}`}
        className="h-full w-full object-cover pointer-events-none select-none"
        draggable={false}
      />

      {/* Drag handle (top-left) */}
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="absolute left-1.5 top-1.5 flex h-7 w-7 cursor-grab active:cursor-grabbing items-center justify-center rounded-md bg-background/85 text-foreground shadow-sm backdrop-blur opacity-0 transition group-hover:opacity-100 focus-visible:opacity-100"
        title="Drag to reorder"
        aria-label="Drag to reorder"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      {/* Action buttons (top-right) */}
      <div className="absolute right-1.5 top-1.5 flex gap-1 opacity-0 transition group-hover:opacity-100 focus-within:opacity-100">
        <Button
          type="button"
          size="sm"
          variant="secondary"
          onClick={onSetPrimary}
          className="h-7 w-7 p-0"
          title="Set as cover"
          aria-label="Set as cover"
        >
          <Star className={cn('h-3.5 w-3.5', image.is_primary && 'fill-current text-gold')} />
        </Button>
        <Button
          type="button"
          size="sm"
          variant="destructive"
          onClick={onRemove}
          className="h-7 w-7 p-0"
          title="Remove image"
          aria-label="Remove image"
        >
          <X className="h-3.5 w-3.5" />
        </Button>
      </div>

      {image.is_primary && (
        <span className="absolute bottom-1.5 left-1.5 rounded bg-gold px-1.5 py-0.5 text-[10px] font-semibold text-navy shadow">
          Cover
        </span>
      )}

      <span className="absolute bottom-1.5 right-1.5 rounded bg-background/85 px-1.5 py-0.5 text-[10px] font-medium text-foreground shadow backdrop-blur">
        #{index + 1}
      </span>
    </div>
  );
}

export default function ImagesManager({ images, onChange }: ImagesManagerProps) {
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const handleAddFiles = useCallback(
    (files: FileList | File[]) => {
      const next: PropertyImage[] = [];
      Array.from(files).forEach((file) => {
        if (!file.type.startsWith('image/')) {
          toast({
            title: 'Invalid file',
            description: `${file.name} is not an image`,
            variant: 'destructive',
          });
          return;
        }
        if (file.size > MAX_FILE_SIZE) {
          toast({
            title: 'File too large',
            description: `${file.name} is larger than 5MB`,
            variant: 'destructive',
          });
          return;
        }
        next.push({
          file,
          preview: URL.createObjectURL(file),
          is_primary: images.length === 0 && next.length === 0,
        });
      });
      if (next.length) onChange([...images, ...next]);
    },
    [images, onChange]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) handleAddFiles(e.target.files);
    e.target.value = '';
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingFiles(false);
    if (e.dataTransfer.files?.length) handleAddFiles(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    const next = images.filter((_, i) => i !== index);
    if (images[index].is_primary && next.length > 0) next[0].is_primary = true;
    onChange(next);
  };

  const setPrimary = (index: number) => {
    onChange(images.map((img, i) => ({ ...img, is_primary: i === index })));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const ids = images.map((img, i) => buildId(img, i));
    const oldIndex = ids.indexOf(active.id as string);
    const newIndex = ids.indexOf(over.id as string);
    if (oldIndex === -1 || newIndex === -1) return;
    onChange(arrayMove(images, oldIndex, newIndex));
  };

  const ids = images.map((img, i) => buildId(img, i));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Images</CardTitle>
        <CardDescription>
          Drag &amp; drop files to upload. Drag tiles to reorder. The cover photo appears first
          everywhere on the site.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Upload dropzone */}
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFiles(true);
          }}
          onDragLeave={() => setIsDraggingFiles(false)}
          onDrop={handleDrop}
          className={cn(
            'flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-6 text-center transition-colors',
            isDraggingFiles
              ? 'border-gold bg-gold/5'
              : 'border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/40'
          )}
        >
          <Upload className="h-6 w-6 text-muted-foreground" />
          <div className="text-sm">
            <span className="font-medium text-foreground">Click to upload</span>
            <span className="text-muted-foreground"> or drag &amp; drop images here</span>
          </div>
          <p className="text-xs text-muted-foreground">PNG, JPG, WEBP — up to 5MB each</p>
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={handleInputChange}
            className="hidden"
          />
        </label>

        {/* Sortable grid */}
        {images.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={ids} strategy={rectSortingStrategy}>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
                {images.map((image, index) => (
                  <SortableImage
                    key={ids[index]}
                    id={ids[index]}
                    image={image}
                    index={index}
                    onSetPrimary={() => setPrimary(index)}
                    onRemove={() => removeImage(index)}
                  />
                ))}
                <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 transition-colors hover:border-muted-foreground/50 hover:bg-muted/40">
                  <div className="text-center">
                    <Plus className="mx-auto h-6 w-6 text-muted-foreground" />
                    <span className="text-xs text-muted-foreground">Add more</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleInputChange}
                    className="hidden"
                  />
                </label>
              </div>
            </SortableContext>
          </DndContext>
        ) : (
          <p className="text-center text-sm text-muted-foreground">No images yet — add some above.</p>
        )}
      </CardContent>
    </Card>
  );
}
