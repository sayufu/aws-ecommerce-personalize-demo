import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { signIn } from 'aws-amplify/auth';
import { View, Flex, Heading, Text, Button, TextField, Card } from '@aws-amplify/ui-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await signIn({ username: email, password });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Flex minHeight="100vh" justifyContent="center" alignItems="center" backgroundColor="var(--amplify-colors-background-secondary)" padding="1rem">
      <Card variation="elevated" width="100%" maxWidth="400px">
        <Heading level={3} textAlign="center" marginBottom="0.5rem">Inicia sesión</Heading>
        <Text textAlign="center" color="var(--amplify-colors-font-secondary)" marginBottom="2rem">
          Accede para ver recomendaciones personalizadas
        </Text>
        <View as="form" onSubmit={handleSubmit}>
          <Flex direction="column" gap="1rem">
            <TextField label="Correo electrónico" type="email" placeholder="tu@email.com"
              value={email} onChange={(e) => setEmail(e.target.value)} required />
            <TextField label="Contraseña" type="password" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)} required />
            {error && <Text color="var(--amplify-colors-red-60)" fontSize="small">{error}</Text>}
            <Button type="submit" variation="primary" isFullWidth isLoading={loading}>
              Iniciar sesión
            </Button>
          </Flex>
        </View>
      </Card>
    </Flex>
  );
}
