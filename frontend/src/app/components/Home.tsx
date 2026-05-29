import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { signOut } from 'aws-amplify/auth';
import { useSession } from '../hooks/useSession';
import {
  View, Flex, Grid, Heading, Text, Button, Card, Badge, Divider, Image,
} from '@aws-amplify/ui-react';
import {
  fetchProducts, fetchTopPicks, fetchUserRecommendations, fetchProduct,
  type Product,
} from '../../api/client';
import LoginModal from './LoginModal';

export default function Home() {
  const navigate = useNavigate();
  const { userId } = useSession();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [tokenHistory, setTokenHistory] = useState<(string | undefined)[]>([undefined]);
  const [currentPage, setCurrentPage] = useState(0);
  const productsPerPage = 8;

  const currentToken = tokenHistory[currentPage];

  const { data: productsData, isLoading: loadingProducts } = useQuery({
    queryKey: ['products', currentToken],
    queryFn: () => fetchProducts(productsPerPage, currentToken),
  });

  const { data: topPicksData } = useQuery({
    queryKey: ['top-picks', userId],
    queryFn: () => fetchTopPicks(userId ?? undefined),
  });

  const { data: userRecsData } = useQuery({
    queryKey: ['user-recs', userId],
    queryFn: () => fetchUserRecommendations(userId!),
    enabled: !!userId,
  });

  return (
    <View minHeight="100vh" backgroundColor="var(--amplify-colors-background-secondary)">
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
        onLoginSuccess={() => setShowLoginModal(false)}
      />

      {/* Header */}
      <View as="header" backgroundColor="var(--amplify-colors-background-primary)" padding="1rem 2rem" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <Flex justifyContent="space-between" alignItems="center" maxWidth="1280px" margin="0 auto">
          <Heading level={3} style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            Ecommerce Demo
          </Heading>
          {userId ? (
            <Flex alignItems="center" gap="1rem">
              <Text fontSize="small" color="var(--amplify-colors-font-secondary)">{userId}</Text>
              <Button variation="link" onClick={() => signOut()}>Cerrar sesión</Button>
            </Flex>
          ) : (
            <Button variation="primary" onClick={() => setShowLoginModal(true)}>Iniciar sesión</Button>
          )}
        </Flex>
      </View>

      <View as="main" maxWidth="1280px" margin="0 auto" padding="2rem">

        {/* Recomendados por usuario */}
        {userId && userRecsData?.items && userRecsData.items.length > 0 && (
          <RecommendationSection
            title="Recomendados para ti"
            itemIds={userRecsData.items.map(i => i.itemId)}
            onNavigate={(asin) => navigate(`/product/${asin}`)}
          />
        )}

        {/* Top Picks */}
        {topPicksData?.items && topPicksData.items.length > 0 && (
          <RecommendationSection
            title="Top picks"
            itemIds={topPicksData.items.map(i => i.itemId)}
            onNavigate={(asin) => navigate(`/product/${asin}`)}
          />
        )}

        {/* <Divider marginBottom="2rem" /> */}

        {/* Catálogo */}
        <Heading level={4} marginBottom="1.5rem">Catálogo de productos</Heading>
        {loadingProducts ? (
          <Text>Cargando productos...</Text>
        ) : (
          <Grid templateColumns={{ base: '1fr', small: '1fr 1fr', large: '1fr 1fr 1fr 1fr' }} gap="1.5rem" marginBottom="2rem">
            {productsData?.items.map((product) => (
              <ProductCard key={product.asin} product={product} onClick={() => navigate(`/product/${product.asin}`)} />
            ))}
          </Grid>
        )}

        {/* Pagination */}
        <Flex justifyContent="center" alignItems="center" gap="0.5rem" wrap="wrap">
          <Button size="small" variation="link" isDisabled={currentPage === 0}
            onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
            ‹
          </Button>
          {tokenHistory.map((_, idx) => (
            <Button key={idx} size="small"
              variation={idx === currentPage ? 'primary' : 'link'}
              onClick={() => { setCurrentPage(idx); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
              {idx + 1}
            </Button>
          ))}
          {productsData?.nextToken && (
            <Button size="small" variation="link"
              onClick={() => {
                if (productsData?.nextToken) {
                  setTokenHistory(h => { const next = [...h]; next[currentPage + 1] = productsData.nextToken; return next; });
                  setCurrentPage(p => p + 1);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }
              }}>
              ›
            </Button>
          )}
        </Flex>
      </View>
    </View>
  );
}

function RecommendationSection({ title, itemIds, onNavigate }: {
  title: string; itemIds: string[]; onNavigate: (asin: string) => void;
}) {
  return (
    <View marginBottom="3rem">
      <Heading level={4} marginBottom="1.5rem">{title}</Heading>
      <Grid templateColumns={{ base: '1fr', small: '1fr 1fr', large: '1fr 1fr 1fr 1fr' }} gap="1.5rem">
        {itemIds.slice(0, 4).map((asin) => (
          <RecommendedProductCard key={asin} asin={asin} onClick={() => onNavigate(asin)} />
        ))}
      </Grid>
    </View>
  );
}

function RecommendedProductCard({ asin, onClick }: { asin: string; onClick: () => void }) {
  const { data: product } = useQuery({
    queryKey: ['product', asin],
    queryFn: () => fetchProduct(asin),
  });
  if (!product) return null;
  return <ProductCard product={product} onClick={onClick} />;
}

export function ProductCard({ product, onClick }: { product: Product; onClick: () => void }) {
  return (
    <Card variation="elevated" padding="0" style={{ cursor: 'pointer', overflow: 'hidden' }} onClick={onClick}>
      <Image src={product.image_url} alt={product.title} width="100%"
        style={{ aspectRatio: '1', objectFit: 'cover', display: 'block' }} />
      <View padding="1rem">
        <Text fontSize="small" color="var(--amplify-colors-font-secondary)" marginBottom="0.25rem">{product.brand}</Text>
        <Text fontWeight="semibold" marginBottom="0.5rem"
          style={{ display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {product.title}
        </Text>
        <Flex alignItems="center" gap="0.25rem" marginBottom="0.5rem">
          <Badge variation="warning" size="small">★ {product.rating}</Badge>
          <Text fontSize="small" color="var(--amplify-colors-font-secondary)">({product.reviews_count})</Text>
        </Flex>
        <Text fontWeight="bold" fontSize="large">
          ${product.final_price?.toFixed(2)}{' '}
          <Text as="span" fontSize="small" fontWeight="normal" color="var(--amplify-colors-font-secondary)">{product.currency}</Text>
        </Text>
      </View>
    </Card>
  );
}
