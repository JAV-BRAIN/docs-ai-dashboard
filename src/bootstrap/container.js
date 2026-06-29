import { config } from '../infrastructure/config/env.js';
import { PostgresUserRepository } from '../infrastructure/persistence/PostgresUserRepository.js';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher.js';
import { JwtTokenService } from '../infrastructure/security/JwtTokenService.js';
import { FileDocumentTextExtractor } from '../infrastructure/documents/FileDocumentTextExtractor.js';
import { LiteLLMSummarizer } from '../infrastructure/ai/LiteLLMSummarizer.js';
import { LiteLLMChatService } from '../infrastructure/ai/LiteLLMChatService.js';
import { LoginUser } from '../application/use-cases/LoginUser.js';
import { ScanDocument } from '../application/use-cases/ScanDocument.js';
import { ChatAboutDocument } from '../application/use-cases/ChatAboutDocument.js';
import { AuthController } from '../infrastructure/http/controllers/AuthController.js';
import { ScanController } from '../infrastructure/http/controllers/ScanController.js';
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
  const documentTextExtractor = new FileDocumentTextExtractor();
  const aiSummarizer = new LiteLLMSummarizer(config.litellm);
  const aiChatService = new LiteLLMChatService(config.litellm);

  // Use cases (application)
  const loginUser = new LoginUser({ userRepository, passwordHasher, tokenService });
  const scanDocument = new ScanDocument({
    documentTextExtractor,
    aiSummarizer,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.defaultModel
  });
  const chatAboutDocument = new ChatAboutDocument({
    aiChatService,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.chatDefaultModel
  });

  // Controllers (driving side)
  const authController = new AuthController({ loginUser });
  const scanController = new ScanController({
    scanDocument,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.defaultModel
  });
  const chatController = new ChatController({ chatAboutDocument });

  return {
    userRepository,
    passwordHasher,
    tokenService,
    documentTextExtractor,
    aiSummarizer,
    aiChatService,
    loginUser,
    scanDocument,
    chatAboutDocument,
    authController,
    scanController,
    chatController
  };
}
