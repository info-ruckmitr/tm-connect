import { useState, useEffect, useRef } from "react";
import { Dimensions, ScaledSize } from "react-native";

const useDimensionsListener = () => {
  const [screenDimension, setScreenDimension] = useState(
    Dimensions.get("screen")
  );
  const [windowDimension, setWindowDimension] = useState(
    Dimensions.get("window")
  );

  useEffect(() => {
    function handleDimensionChange({
      window,
      screen
    }: {
      window: ScaledSize;
      screen: ScaledSize;
    }) {
      setWindowDimension(window);
      setScreenDimension(screen);
    }

    const resizeListener = Dimensions.addEventListener("change", handleDimensionChange);
    return () => {
      resizeListener.remove();
    };
  }, []);

  return {
    screen: screenDimension,
    window: windowDimension
  };
};

type EffectParams = {
  screen: ScaledSize;
  window: ScaledSize;
};

type EffectCallback =
  | ((opts: EffectParams) => () => any)
  | ((opts: EffectParams) => undefined)
  | ((opts: EffectParams) => void);

const useDimensionsChange = (effect: EffectCallback) => {
  const hasMountRef = useRef(false);
  const dimensions = useDimensionsListener();

  useEffect(() => {
    if (hasMountRef.current) {
      const destroy = effect(dimensions);
      let cleanUp: any = () => null;
      if (typeof destroy === "function") {
        cleanUp = destroy;
      }
      return () => cleanUp();
    } else {
      hasMountRef.current = true;
    }
  }, [dimensions, effect]);
};

const percentageCalculation = (max: number, val: number) => max * (val / 100);

const fontCalculation = (height: number, width: number, val: number) => {
  const widthDimension = height > width ? width : height;
  const aspectRatioBasedHeight = (16 / 9) * widthDimension;
  return percentageCalculation(
    Math.sqrt(
      Math.pow(aspectRatioBasedHeight, 2) + Math.pow(widthDimension, 2)
    ),
    val
  );
};

export const useResponsiveScale = () => {
  const { window, screen } = useDimensionsListener();

  // Window-based responsive values
  const responsiveHeight = (h: number) => percentageCalculation(window.height || 0, h);
  const responsiveWidth = (w: number) => percentageCalculation(window.width || 0, w);
  const responsiveFontSize = (f: number) => fontCalculation(window.height || 0, window.width || 0, f);
  
  // Screen-based responsive values
  const responsiveScreenHeight = (h: number) => percentageCalculation(screen.height || 0, h);
  const responsiveScreenWidth = (w: number) => percentageCalculation(screen.width || 0, w);
  const responsiveScreenFontSize = (f: number) => fontCalculation(screen.height || 0, screen.width || 0, f);

  // Padding and margin helpers (based on window width)
  const responsivePadding = (p: number) => (window.width || 0) * (p / 100);
  const responsiveMargin = (m: number) => (window.width || 0) * (m / 100);
  const responsiveBorderRadius = (r: number) => (window.width || 0) * (r / 100);
  
  // Fixed pixel-based responsive scaling
  const scale = (size: number) => {
    const baseWidth = 375; // iPhone 8 width
    return (window.width || 375) / baseWidth * size;
  };

  // Comprehensive responsive object for easy access
  const responsive = {
    // Font sizes
    fontSize: {
      xs: responsiveFontSize(0.8),
      sm: responsiveFontSize(1),
      base: responsiveFontSize(1.2),
      lg: responsiveFontSize(1.4),
      xl: responsiveFontSize(1.6),
      '2xl': responsiveFontSize(1.8),
      '3xl': responsiveFontSize(2),
    },
    // Spacing (padding/margin)
    spacing: {
      xs: scale(4),
      sm: scale(8),
      md: scale(12),
      lg: scale(16),
      xl: scale(20),
      '2xl': scale(24),
      '3xl': scale(32),
    },
    // Border radius
    radius: {
      sm: scale(4),
      md: scale(8),
      lg: scale(12),
      xl: scale(16),
      '2xl': scale(20),
      '3xl': scale(24),
    },
    // Heights
    height: {
      xs: scale(24),
      sm: scale(32),
      md: scale(40),
      lg: scale(48),
      xl: scale(56),
      '2xl': scale(64),
    },
    // Icon sizes
    icon: {
      xs: scale(12),
      sm: scale(16),
      md: scale(20),
      lg: scale(24),
      xl: scale(32),
    },
  };

  return {
    responsiveHeight,
    responsiveWidth,
    responsiveFontSize,
    responsiveScreenHeight,
    responsiveScreenWidth,
    responsiveScreenFontSize,
    responsivePadding,
    responsiveMargin,
    responsiveBorderRadius,
    scale,
    responsive,
    useDimensionsChange,
    windowWidth: window.width,
    windowHeight: window.height,
  };
};

export default useDimensionsListener;