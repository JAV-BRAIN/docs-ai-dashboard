import { config } from '../infrastructure/config/env.js';
import { PostgresUserRepository } from '../infrastructure/persistence/PostgresUserRepository.js';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher.js';
import { JwtTokenService } from '../infrastructure/security/JwtTokenService.js';
import { LoginUser } from '../application/use-cases/LoginUser.js';
import { AuthController } from '../infrastructure/http/controllers/AuthController.js';
import { LiteLLMChatService } from '../infrastructure/ai/LiteLLMChatService.js';
import { ChatMessage } from '../application/use-cases/ChatMessage.js';
import { ChatController } from '../infrastructure/http/controllers/ChatController.js';

/**
 * Composition root — the ONE place where concrete adapters are chosen
 * and injected into use cases. Swap an adapter here and nothing else changes.
 */
export function buildContainer() {
  // Adapters (driven side)
  const userRepository = new PostgresUserRepository();
  const passwordHasher = new BcryptPasswordHasher();
  const tokenService = new JwtTokenService(config.jwt);
  const aiChatService = new LiteLLMChatService(config.litellm);

  // Use cases (application)
  const loginUser = new LoginUser({ userRepository, passwordHasher, tokenService });
  const chatMessageUseCase = new ChatMessage({ aiChatService });

  // Controllers (driving side)
  const authController = new AuthController({ loginUser });
  const chatController = new ChatController({ chatMessageUseCase });

  return {
    userRepository, passwordHasher, tokenService, loginUser, authController,
    aiChatService, chatMessageUseCase, chatController,
  };
}
