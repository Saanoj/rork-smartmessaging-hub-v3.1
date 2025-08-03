import React, { useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator } from 'react-native';
import { ChevronDown, RefreshCw, Check, X } from 'lucide-react-native';
import { colors } from '@/constants/colors';
import { AIResponseOptions, LanguageOption, ToneOption } from '@/types/message';
import { languageOptions, toneOptions } from '@/mocks/ai-options';

interface AIResponseGeneratorProps {
  onGenerate: (options: AIResponseOptions) => Promise<string>;
  onAccept: (response: string) => void;
  onCancel: () => void;
}

export const AIResponseGenerator: React.FC<AIResponseGeneratorProps> = ({
  onGenerate,
  onAccept,
  onCancel,
}) => {
  const [language, setLanguage] = useState<LanguageOption>(languageOptions[0]);
  const [tone, setTone] = useState<ToneOption>(toneOptions[0]);
  const [showLanguageOptions, setShowLanguageOptions] = useState(false);
  const [showToneOptions, setShowToneOptions] = useState(false);
  const [generatedResponse, setGeneratedResponse] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    try {
      setIsGenerating(true);
      setError(null);
      const response = await onGenerate({
        language: language.id,
        tone: tone.id,
      });
      setGeneratedResponse(response);
    } catch (err) {
      setError('Failed to generate response. Please try again.');
      console.error('Error generating AI response:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRegenerateResponse = () => {
    setGeneratedResponse(null);
    handleGenerate();
  };

  const handleAcceptResponse = () => {
    if (generatedResponse) {
      onAccept(generatedResponse);
    }
  };

  return (
    <View style={styles.container} testID="ai-response-generator">
      <View style={styles.header}>
        <Text style={styles.title}>AI Response Generator</Text>
        <TouchableOpacity style={styles.closeButton} onPress={onCancel}>
          <X size={20} color={colors.textLight} />
        </TouchableOpacity>
      </View>

      <View style={styles.optionsContainer}>
        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Language:</Text>
          <TouchableOpacity 
            style={styles.selector}
            onPress={() => {
              setShowLanguageOptions(!showLanguageOptions);
              setShowToneOptions(false);
            }}
          >
            <Text style={styles.selectorText}>{language.label} ({language.nativeName})</Text>
            <ChevronDown size={16} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {showLanguageOptions && (
          <View style={styles.dropdownMenu}>
            {languageOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.dropdownItem}
                onPress={() => {
                  setLanguage(option);
                  setShowLanguageOptions(false);
                }}
              >
                <Text style={[
                  styles.dropdownText,
                  language.id === option.id && styles.selectedDropdownText
                ]}>
                  {option.label} ({option.nativeName})
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <View style={styles.optionRow}>
          <Text style={styles.optionLabel}>Tone:</Text>
          <TouchableOpacity 
            style={styles.selector}
            onPress={() => {
              setShowToneOptions(!showToneOptions);
              setShowLanguageOptions(false);
            }}
          >
            <Text style={styles.selectorText}>{tone.label}</Text>
            <ChevronDown size={16} color={colors.textLight} />
          </TouchableOpacity>
        </View>

        {showToneOptions && (
          <View style={styles.dropdownMenu}>
            {toneOptions.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.dropdownItem}
                onPress={() => {
                  setTone(option);
                  setShowToneOptions(false);
                }}
              >
                <Text style={[
                  styles.dropdownText,
                  tone.id === option.id && styles.selectedDropdownText
                ]}>
                  {option.label}
                </Text>
                <Text style={styles.dropdownDescription}>{option.description}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>

      {!generatedResponse && !isGenerating && (
        <TouchableOpacity 
          style={styles.generateButton}
          onPress={handleGenerate}
        >
          <Text style={styles.generateButtonText}>Generate Response</Text>
        </TouchableOpacity>
      )}

      {isGenerating && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Generating response...</Text>
        </View>
      )}

      {error && (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity 
            style={styles.retryButton}
            onPress={handleGenerate}
          >
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {generatedResponse && (
        <View style={styles.responseContainer}>
          <Text style={styles.responseText}>{generatedResponse}</Text>
          
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={handleRegenerateResponse}
            >
              <RefreshCw size={18} color={colors.primary} />
              <Text style={styles.actionButtonText}>Regenerate</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={[styles.actionButton, styles.acceptButton]}
              onPress={handleAcceptResponse}
            >
              <Check size={18} color={colors.white} />
              <Text style={styles.acceptButtonText}>Use Response</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    padding: 16,
    shadowColor: colors.black,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.text,
  },
  closeButton: {
    padding: 4,
  },
  optionsContainer: {
    marginBottom: 16,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  optionLabel: {
    width: 80,
    fontSize: 15,
    color: colors.text,
  },
  selector: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  selectorText: {
    fontSize: 14,
    color: colors.text,
  },
  dropdownMenu: {
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.background,
    maxHeight: 200,
  },
  dropdownItem: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  dropdownText: {
    fontSize: 14,
    color: colors.text,
  },
  selectedDropdownText: {
    color: colors.primary,
    fontWeight: '600',
  },
  dropdownDescription: {
    fontSize: 12,
    color: colors.textLight,
    marginTop: 2,
  },
  generateButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  generateButtonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: '600',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: colors.textLight,
  },
  errorContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  errorText: {
    color: colors.error,
    marginBottom: 12,
    textAlign: 'center',
  },
  retryButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: colors.card,
    borderRadius: 8,
  },
  retryButtonText: {
    color: colors.primary,
    fontWeight: '500',
  },
  responseContainer: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  responseText: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    backgroundColor: colors.background,
  },
  actionButtonText: {
    marginLeft: 8,
    color: colors.primary,
    fontWeight: '500',
  },
  acceptButton: {
    backgroundColor: colors.primary,
  },
  acceptButtonText: {
    marginLeft: 8,
    color: colors.white,
    fontWeight: '500',
  },
});