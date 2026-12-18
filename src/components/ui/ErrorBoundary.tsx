'use client';

import React from 'react';
import { GlassPanel } from './GlassPanel';
import { Button } from './Button';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallbackTitle?: string;
  fallbackMessage?: string;
  fallbackRender?: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage?: string;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, errorMessage: error.message };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallbackRender) {
        return this.props.fallbackRender;
      }
      return (
        <GlassPanel className="p-6 text-center" role="alert">
          <h3 className="font-display text-lg text-[#F3F4FF]">
            {this.props.fallbackTitle ?? 'Display Fallback Active'}
          </h3>
          <p className="mt-2 text-sm text-[#9EA3C7]">
            {this.props.fallbackMessage ??
              'An interactive layer encountered an issue. You can continue using the accessible view or retry.'}
          </p>
          <Button
            variant="secondary"
            size="sm"
            className="mt-4"
            onClick={() => this.setState({ hasError: false, errorMessage: undefined })}
          >
            Retry Module
          </Button>
        </GlassPanel>
      );
    }

    return this.props.children;
  }
}
