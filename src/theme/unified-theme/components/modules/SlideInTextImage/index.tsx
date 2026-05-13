import { ModuleMeta } from '../../types/modules.js';
import { RichText, Island } from '@hubspot/cms-components';
import HeadingComponent from '../../HeadingComponent/index.js';
import { Button } from '../../ButtonComponent/index.js';
import { AlignmentFieldType } from '@hubspot/cms-components/fields';
import { ElementPositionType, SectionVariantType } from '../../types/fields.js';
import { getLinkFieldHref, getLinkFieldRel, getLinkFieldTarget } from '../../utils/content-fields.js';
import { getAlignmentFieldCss } from '../../utils/style-fields.js';
import styles from './slide-in-text-image.module.css';
import imageAndTextIconSvg from './assets/image.svg';
import { sectionColorsMap } from '../../utils/section-color-map.js';
import { staticWithModule } from '../../utils/classnames.js';
import { createComponent } from '../../utils/create-component.js';
import { CSSPropertiesMap } from '../../types/components.js';
import { SlideInTextImageProps } from './types.js';
// @ts-expect-error -- ?island not typed
import ScrollAnimationIsland from './islands/ScrollAnimationIsland.js?island';

const swm = staticWithModule(styles);

// Slide in text and image component

// Functions to pull in corresponding CSS variables on component based on field values

function generateColorCssVars(sectionVariantField: SectionVariantType): CSSPropertiesMap {
  return {
    '--hsElevate--slideInTextImage__textColor': sectionColorsMap[sectionVariantField].textColor,
    '--hsElevate--slideInTextImage__accentColor': sectionColorsMap[sectionVariantField].accentColor,
    '--hsElevate--blockquote__textColor': sectionColorsMap[sectionVariantField].blockquoteTextColor,
    '--hsElevate--blockquote__backgroundColor': sectionColorsMap[sectionVariantField].blockquoteBackgroundColor,
    '--hsElevate--blockquote__accentColor': sectionColorsMap[sectionVariantField].blockquoteAccentColor,
  };
}

function generateImagePositionCssVars(imagePositionField: ElementPositionType): CSSPropertiesMap {
  const imagePositionMap = {
    left: '0',
    right: '1',
  };

  return { '--hsElevate--slideInTextImage__order': imagePositionMap[imagePositionField] };
}

function generateAlignmentCssVars(alignmentField: AlignmentFieldType['default']): CSSPropertiesMap {
  const alignmentCss = getAlignmentFieldCss(alignmentField);

  return { '--hsElevate--slideInTextImage__alignItems': alignmentCss.alignItems || 'center' };
}

// Components

const SlideInTextImage = createComponent('div');
const ImageContainer = createComponent('div');
const Image = createComponent('img');
const ContentContainer = createComponent('div');

export const Component = (props: SlideInTextImageProps) => {
  const {
    groupImage: { imagePosition, image },
    groupContent: { headingAndTextHeadingLevel, headingAndTextHeading, richTextContentHTML },
    groupButton: { showButton, buttonContentText: text, buttonContentLink: link, buttonContentShowIcon: showIcon, buttonContentIconPosition: iconPosition },
    groupStyle: {
      groupContent: { sectionStyleVariant, headingStyleVariant, verticalAlignment },
      groupButton: { buttonStyleSize, buttonStyleVariant },
    },
  } = props;

  const buttonHref = getLinkFieldHref(link);
  const buttonRel = getLinkFieldRel(link);
  const buttonTarget = getLinkFieldTarget(link);
  const hasContent = headingAndTextHeading || richTextContentHTML || showButton;

  const cssVarsMap = {
    ...generateImagePositionCssVars(imagePosition),
    ...generateColorCssVars(sectionStyleVariant),
    ...generateAlignmentCssVars(verticalAlignment),
  };

  return (
    <SlideInTextImage className={swm('hs-elevate-slide-in-text-image')} style={cssVarsMap}>
      <Island module={ScrollAnimationIsland} />
      {image.src && (
        <ImageContainer className={swm('hs-elevate-slide-in-text-image__image-container')}>
          <Image
            className={swm('hs-elevate-slide-in-text-image__image')}
            src={image.src}
            alt={image.alt}
            width={image.width}
            height={image.height}
            loading={image.loading !== 'disabled' ? image.loading : 'eager'}
          />
        </ImageContainer>
      )}
      {hasContent && (
        <ContentContainer className={swm('hs-elevate-slide-in-text-image__content-container')}>
          {headingAndTextHeading && (
            <HeadingComponent
              additionalClassArray={['hs-elevate-slide-in-text-image__title']}
              headingLevel={headingAndTextHeadingLevel}
              headingStyleVariant={headingStyleVariant}
              heading={headingAndTextHeading}
            />
          )}
          {richTextContentHTML && <RichText className="hs-elevate-slide-in-text-image__body" fieldPath="groupContent.richTextContentHTML" />}
          {showButton && (
            <Button
              additionalClassArray={['hs-elevate-slide-in-text-image__button']}
              buttonSize={buttonStyleSize}
              buttonStyle={buttonStyleVariant}
              href={buttonHref}
              rel={buttonRel}
              target={buttonTarget}
              showIcon={showIcon}
              iconFieldPath="groupButton.buttonContentIcon"
              iconPosition={iconPosition}
            >
              {text}
            </Button>
          )}
        </ContentContainer>
      )}
    </SlideInTextImage>
  );
};

export { fields } from './fields.js';

export const meta: ModuleMeta = {
  label: 'SlidingTextImage',
  content_types: ['SITE_PAGE', 'LANDING_PAGE'],
  icon: imageAndTextIconSvg,
  categories: ['design'],
};

export const defaultModuleConfig = {
  moduleName: 'elevate/components/modules/slide_in_text_image',
  version: 0,
  themeModule: true,
};
