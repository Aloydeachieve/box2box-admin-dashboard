import { EditTutorialView } from '@/components/tutorials/EditTutorialView';

interface EditTutorialPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditTutorialPage({ params }: EditTutorialPageProps) {
  const resolvedParams = await params;
  return <EditTutorialView tutorialId={resolvedParams.id} />;
}
