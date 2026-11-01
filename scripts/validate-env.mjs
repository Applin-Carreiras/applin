#!/usr/bin/env node
/**
 * @fileoverview Valida se todas as variáveis de ambiente obrigatórias estão configuradas
 * @module scripts/validate-env
 */

import process from 'node:process';

/**
 * Variáveis obrigatórias para o funcionamento do portal
 */
const REQUIRED_VARS = [
  'NEXT_PUBLIC_SITE_URL',
  'AWS_REGION',
  'AWS_ACCESS_KEY_ID',
  'AWS_SECRET_ACCESS_KEY',
  'DYNAMODB_TABLE_NAME',
];

/**
 * Variáveis recomendadas (warnings se ausentes)
 */
const RECOMMENDED_VARS = [
  'BLOG_IMAGES_BUCKET',
  'BLOG_CDN_BASE_URL',
  'REVALIDATION_SECRET',
  'EDITORIAL_DRAFTS_SECRET',
  'APPLIN_PROJECT_API_KEY',
  'INDEXNOW_KEY',
  'INDEXNOW_HOST',
];

/**
 * Valida formato de URL
 * @param {string} url - URL a ser validada
 * @returns {boolean}
 */
function isValidUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Valida formato de AWS Access Key ID
 * @param {string} key - Access Key a ser validada
 * @returns {boolean}
 */
function isValidAwsAccessKey(key) {
  return /^AKIA[0-9A-Z]{16}$/.test(key);
}

/**
 * Valida formato de AWS Region
 * @param {string} region - Região a ser validada
 * @returns {boolean}
 */
function isValidAwsRegion(region) {
  return /^[a-z]{2}-[a-z]+-\d{1}$/.test(region);
}

/**
 * Valida formato de secret key (mínimo 16 caracteres)
 * @param {string} secret - Secret a ser validada
 * @returns {boolean}
 */
function isValidSecret(secret) {
  return secret && secret.length >= 16;
}

/**
 * Executa validações específicas por variável
 * @param {string} varName - Nome da variável
 * @param {string} value - Valor da variável
 * @returns {{valid: boolean, message?: string}}
 */
function validateValue(varName, value) {
  if (!value || value.trim() === '') {
    return { valid: false };
  }

  switch (varName) {
    case 'NEXT_PUBLIC_SITE_URL':
    case 'NEXT_PUBLIC_APP_URL':
    case 'BLOG_CDN_BASE_URL':
    case 'INTERNAL_API_URL':
      if (!isValidUrl(value)) {
        return { valid: false, message: `URL inválida: ${value}` };
      }
      break;

    case 'AWS_ACCESS_KEY_ID':
      if (!isValidAwsAccessKey(value)) {
        return {
          valid: false,
          message: 'Formato inválido. Esperado: AKIA + 16 caracteres alfanuméricos',
        };
      }
      break;

    case 'AWS_REGION':
      if (!isValidAwsRegion(value)) {
        return {
          valid: false,
          message: 'Formato inválido. Exemplo: us-east-2',
        };
      }
      break;

    case 'REVALIDATION_SECRET':
    case 'EDITORIAL_DRAFTS_SECRET':
      if (!isValidSecret(value)) {
        return {
          valid: false,
          message: 'Secret muito curto. Mínimo: 16 caracteres',
        };
      }
      break;

    case 'AWS_SECRET_ACCESS_KEY':
      if (value.length < 40) {
        return {
          valid: false,
          message: 'Secret key muito curto. Esperado: 40+ caracteres',
        };
      }
      break;
  }

  return { valid: true };
}

/**
 * Executa validação de todas as variáveis
 */
function validateEnvironment() {
  console.log('🔍 Validando variáveis de ambiente...\n');

  let hasErrors = false;
  let hasWarnings = false;

  // Valida variáveis obrigatórias
  console.log('✅ Variáveis Obrigatórias:\n');
  for (const varName of REQUIRED_VARS) {
    const value = process.env[varName];
    const validation = validateValue(varName, value);

    if (!validation.valid) {
      console.error(`❌ ${varName}: AUSENTE ou INVÁLIDA`);
      if (validation.message) {
        console.error(`   └─ ${validation.message}`);
      }
      hasErrors = true;
    } else {
      // Mascarar secrets no output
      const displayValue =
        varName.includes('SECRET') || varName.includes('KEY')
          ? value.slice(0, 8) + '...'
          : value;
      console.log(`✅ ${varName}: ${displayValue}`);
    }
  }

  // Valida variáveis recomendadas
  console.log('\n⚠️  Variáveis Recomendadas:\n');
  for (const varName of RECOMMENDED_VARS) {
    const value = process.env[varName];
    const validation = validateValue(varName, value);

    if (!validation.valid) {
      console.warn(`⚠️  ${varName}: AUSENTE ou INVÁLIDA`);
      if (validation.message) {
        console.warn(`   └─ ${validation.message}`);
      }
      hasWarnings = true;
    } else {
      const displayValue =
        varName.includes('SECRET') || varName.includes('KEY')
          ? value.slice(0, 8) + '...'
          : value;
      console.log(`✅ ${varName}: ${displayValue}`);
    }
  }

  // Valida fallbacks e aliases
  console.log('\n🔗 Fallbacks e Aliases:\n');
  
  // AWS_DEFAULT_REGION como fallback
  if (!process.env.AWS_REGION && process.env.AWS_DEFAULT_REGION) {
    console.log(`✅ AWS_DEFAULT_REGION → ${process.env.AWS_DEFAULT_REGION} (fallback ativo)`);
  }

  // BLOG_IMAGES_BUCKET fallback
  if (!process.env.BLOG_IMAGES_BUCKET && process.env.AWS_S3_BUCKET) {
    console.log(`✅ AWS_S3_BUCKET → ${process.env.AWS_S3_BUCKET} (fallback ativo)`);
  }

  // CDN fallback
  if (!process.env.BLOG_CDN_BASE_URL && process.env.NEXT_PUBLIC_CDN_URL) {
    console.log(`✅ NEXT_PUBLIC_CDN_URL → ${process.env.NEXT_PUBLIC_CDN_URL} (fallback ativo)`);
  }

  // Summary
  console.log('\n' + '='.repeat(60));
  if (hasErrors) {
    console.error('\n❌ ERRO: Variáveis obrigatórias ausentes ou inválidas');
    console.error('   Consulte: docs/configuracao-ambiente.md\n');
    process.exit(1);
  } else if (hasWarnings) {
    console.warn('\n⚠️  ATENÇÃO: Algumas variáveis recomendadas estão ausentes');
    console.warn('   O portal funcionará com limitações.');
    console.warn('   Consulte: docs/configuracao-ambiente.md\n');
    process.exit(0); // Não falha, apenas avisa
  } else {
    console.log('\n✅ Todas as variáveis estão configuradas corretamente!\n');
    process.exit(0);
  }
}

// Executa validação
validateEnvironment();
