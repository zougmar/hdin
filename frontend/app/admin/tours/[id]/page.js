'use client';

import { useParams } from 'next/navigation';
import TourEditor from '@/components/admin/TourEditor';

export default function EditTourPage() {
  const { id } = useParams();
  return <TourEditor id={id} />;
}
