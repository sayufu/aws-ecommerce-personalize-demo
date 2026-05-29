import React, { useState } from 'react';
import { signIn } from 'aws-amplify/auth';
import { View, Flex, Heading, Text, Button, TextField, Card } from '@aws-amplify/ui-react';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoginSuccess: (userId: string) => void;
}

export default function LoginModal({ isOpen, onClose, onLoginSuccess }: LoginModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await signIn({ username: email, password });
      onLoginSuccess(result.nextStep?.signInStep === 'DONE' ? email : email);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View position="fixed" top="0" left="0" width="100%" height="100%"
      style={{ zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <View position="absolute" top="0" left="0" width="100%" height="100%"
        backgroundColor="rgba(0,0,0,0.5)" onClick={onClose} />
      <Card variation="elevated" width="100%" maxWidth="400px" margin="1rem"
        style={{ position: 'relative', zIndex: 1 }}>
        <Flex justifyContent="space-between" alignItems="flex-start" marginBottom="1.5rem">
          <View>
            <Heading level={4} marginBottom="0.25rem">Inicia sesión</Heading>
            <Text fontSize="small" color="var(--amplify-colors-font-secondary)">
              Accede para ver recomendaciones personalizadas
            </Text>
          </View>
          <Button variation="link" size="small" onClick={onClose} ariaLabel="Cerrar">✕</Button>
        </Flex>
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
    </View>
  );
}
