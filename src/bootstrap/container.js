import { config } from '../infrastructure/config/env.js';
import { PostgresUserRepository } from '../infrastructure/persistence/PostgresUserRepository.js';
import { BcryptPasswordHasher } from '../infrastructure/security/BcryptPasswordHasher.js';
import { JwtTokenService } from '../infrastructure/security/JwtTokenService.js';
import { FileDocumentTextExtractor } from '../infrastructure/documents/FileDocumentTextExtractor.js';
import { LiteLLMSummarizer } from '../infrastructure/ai/LiteLLMSummarizer.js';
import { LiteLLMChat } from '../infrastructure/ai/LiteLLMChat.js';
import { LoginUser } from '../application/use-cases/LoginUser.js';
import { ScanDocument } from '../application/use-cases/ScanDocument.js';
import { AskDocument } from '../application/use-cases/AskDocument.js';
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
  const aiChat = new LiteLLMChat(config.litellm);

  // Use cases (application)
  const loginUser = new LoginUser({ userRepository, passwordHasher, tokenService });
  const scanDocument = new ScanDocument({
    documentTextExtractor,
    aiSummarizer,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.defaultModel
  });
  const askDocument = new AskDocument({
    aiChat,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.defaultModel
  });

  // Controllers (driving side)
  const authController = new AuthController({ loginUser });
  const scanController = new ScanController({
    scanDocument,
    allowedModels: config.litellm.allowedModels,
    defaultModel: config.litellm.defaultModel
  });
  const chatController = new ChatController({ askDocument });

  return {
    userRepository,
    passwordHasher,
    tokenService,
    documentTextExtractor,
    aiSummarizer,
    aiChat,
    loginUser,
    scanDocument,
    askDocument,
    authController,
    scanController,
    chatController
  };
}
