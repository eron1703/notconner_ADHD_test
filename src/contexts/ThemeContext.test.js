import React from 'react';
import { render, screen, act, renderHook } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';

describe('ThemeContext', () => {
  let localStorageMock;
  let matchMediaMock;

  beforeEach(() => {
    localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      clear: jest.fn()
    };
    global.localStorage = localStorageMock;

    matchMediaMock = jest.fn();
    global.window.matchMedia = matchMediaMock;

    document.documentElement.setAttribute = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('getInitialTheme', () => {
    it('should return saved theme from localStorage if available', () => {
      localStorageMock.getItem.mockReturnValue('dark');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current.theme).toBe('dark');
      expect(localStorageMock.getItem).toHaveBeenCalledWith('theme');
    });

    it('should return dark theme if no saved theme and system prefers dark', () => {
      localStorageMock.getItem.mockReturnValue(null);
      matchMediaMock.mockReturnValue({ matches: true });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current.theme).toBe('dark');
    });

    it('should return light theme if no saved theme and system prefers light', () => {
      localStorageMock.getItem.mockReturnValue(null);
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current.theme).toBe('light');
    });
  });

  describe('ThemeProvider', () => {
    it('should render children', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      render(
        <ThemeProvider>
          <div>Test Child</div>
        </ThemeProvider>
      );

      expect(screen.getByText('Test Child')).toBeInTheDocument();
    });

    it('should set data-theme attribute on mount', () => {
      localStorageMock.getItem.mockReturnValue('dark');
      matchMediaMock.mockReturnValue({ matches: false });

      renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
    });

    it('should save theme to localStorage on mount', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'light');
    });
  });

  describe('toggleTheme', () => {
    it('should toggle from light to dark', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current.theme).toBe('light');

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.theme).toBe('dark');
    });

    it('should toggle from dark to light', () => {
      localStorageMock.getItem.mockReturnValue('dark');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current.theme).toBe('dark');

      act(() => {
        result.current.toggleTheme();
      });

      expect(result.current.theme).toBe('light');
    });

    it('should update localStorage when theme changes', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      act(() => {
        result.current.toggleTheme();
      });

      expect(localStorageMock.setItem).toHaveBeenCalledWith('theme', 'dark');
    });

    it('should update data-theme attribute when theme changes', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      act(() => {
        result.current.toggleTheme();
      });

      expect(document.documentElement.setAttribute).toHaveBeenCalledWith('data-theme', 'dark');
    });
  });

  describe('useTheme', () => {
    it('should throw error when used outside ThemeProvider', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      expect(() => {
        renderHook(() => useTheme());
      }).toThrow('useTheme must be used within a ThemeProvider');

      consoleSpy.mockRestore();
    });

    it('should return theme and toggleTheme when used within ThemeProvider', () => {
      localStorageMock.getItem.mockReturnValue('light');
      matchMediaMock.mockReturnValue({ matches: false });

      const { result } = renderHook(() => useTheme(), {
        wrapper: ThemeProvider
      });

      expect(result.current).toHaveProperty('theme');
      expect(result.current).toHaveProperty('toggleTheme');
      expect(typeof result.current.toggleTheme).toBe('function');
    });
  });
});
