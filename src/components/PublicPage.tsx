import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { db } from '../lib/firebase';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { LandingPage } from '../types';
import { LandingPageRenderer } from './LandingPageRenderer';

export function PublicPage() {
  const { slug } = useParams();
  const [page, setPage] = useState<LandingPage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPageBySlug = async () => {
      if (!slug) return;
      try {
        const q = query(collection(db, 'pages'), where('slug', '==', slug.toLowerCase()), limit(1));
        const querySnapshot = await getDocs(q);
        if (!querySnapshot.empty) {
          const docData = querySnapshot.docs[0];
          setPage({ id: docData.id, ...docData.data() } as LandingPage);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchPageBySlug();
  }, [slug]);

  if (loading) return null;
  if (!page) return <div className="min-h-screen flex items-center justify-center font-display">404 - Página não encontrada.</div>;

  return <LandingPageRenderer config={page.config} pageId={page.id} />;
}
