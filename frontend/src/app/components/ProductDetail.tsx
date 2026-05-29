import React from 'react';
import { useParams, useNavigate } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import {
  View, Flex, Grid, Heading, Text, Button, Card, Badge, Divider, Image,
} from '@aws-amplify/ui-react';
import { fetchProduct, fetchSimilarItems } from '../../api/client';
import { ProductCard } from './Home';

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data: product, isLoading, isError } = useQuery({
    queryKey: ['product', id],
    queryFn: () => fetchProduct(id!),
    enabled: !!id,
  });

  const { data: similarData } = useQuery({
    queryKey: ['similar', id],
    queryFn: () => fetchSimilarItems(id!),
    enabled: !!id,
  });

  if (isLoading) {
    return <Flex minHeight="100vh" justifyContent="center" alignItems="center"><Text>Cargando...</Text></Flex>;
  }

  if (isError || !product) {
    return <Flex minHeight="100vh" justifyContent="center" alignItems="center"><Text>Producto no encontrado</Text></Flex>;
  }

  return (
    <View minHeight="100vh" backgroundColor="var(--amplify-colors-background-secondary)">
      <View as="header" backgroundColor="var(--amplify-colors-background-primary)" padding="1rem 2rem" style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
        <View maxWidth="1280px" margin="0 auto">
          <Button variation="link" onClick={() => navigate('/')}>← Volver a la tienda</Button>
        </View>
      </View>

      <View as="main" maxWidth="1280px" margin="0 auto" padding="2rem">
        <Card variation="elevated" marginBottom="3rem">
          <Grid templateColumns={{ base: '1fr', medium: '1fr 1fr' }} gap="2rem">
            <Image
              src={product.image_url}
              alt={product.title}
              width="100%"
              style={{ aspectRatio: '1', objectFit: 'cover', borderRadius: 'var(--amplify-radii-medium)' }}
            />
            <View>
              <Text color="var(--amplify-colors-font-secondary)" marginBottom="0.5rem">{product.brand}</Text>
              <Heading level={2} marginBottom="1rem">{product.title}</Heading>
              <Flex alignItems="center" gap="0.5rem" marginBottom="1.5rem">
                <Badge variation="warning">★ {product.rating}</Badge>
                <Text color="var(--amplify-colors-font-secondary)">({product.reviews_count} reseñas)</Text>
              </Flex>
              <Heading level={3} marginBottom="1.5rem">
                ${product.final_price?.toFixed(2)}{' '}
                <Text as="span" fontSize="medium" fontWeight="normal" color="var(--amplify-colors-font-secondary)">{product.currency}</Text>
              </Heading>
              <Divider marginBottom="1.5rem" />
              <Heading level={5} marginBottom="0.5rem">Descripción</Heading>
              <Text lineHeight="1.6" marginBottom="2rem">{product.description}</Text>
              <Button variation="primary" isFullWidth>Añadir al carrito</Button>
            </View>
          </Grid>
        </Card>

        {/* Productos similares via Personalize */}
        {similarData?.items && similarData.items.length > 0 && (
          <View>
            <Heading level={4} marginBottom="1.5rem">Los usuarios también vieron</Heading>
            <Grid templateColumns={{ base: '1fr', small: '1fr 1fr', large: '1fr 1fr 1fr 1fr' }} gap="1.5rem">
              {similarData.items.slice(0, 4).map(({ itemId }) => (
                <SimilarProductCard key={itemId} asin={itemId} onClick={() => navigate(`/product/${itemId}`)} />
              ))}
            </Grid>
          </View>
        )}
      </View>
    </View>
  );
}

function SimilarProductCard({ asin, onClick }: { asin: string; onClick: () => void }) {
  const { data: product } = useQuery({
    queryKey: ['product', asin],
    queryFn: () => fetchProduct(asin),
  });
  if (!product) return null;
  return <ProductCard product={product} onClick={onClick} />;
}
