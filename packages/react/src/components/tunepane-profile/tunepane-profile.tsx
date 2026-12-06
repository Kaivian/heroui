"use client";

import type {TunepaneProfileClassNames} from "./context";
import type {TunepaneProfilePlan, TunepaneProfileUser} from "./profile-data";
import type {CropResult} from "../image-crop";
import type {TunepaneProfileVariants} from "@heroui/styles";
import type {ComponentPropsWithRef, KeyboardEvent, ReactNode} from "react";

import {tunepaneProfileVariants} from "@heroui/styles";
import {Camera, Check, ImagePlus} from "lucide-react";
import {useLayoutEffect, useRef, useState} from "react";

import {Avatar} from "../avatar";
import {Banner} from "../banner";
import {Button} from "../button";
import {ImageCrop} from "../image-crop";
import {Modal} from "../modal";
import {Tooltip} from "../tooltip";

import {ProfileClasses} from "./context";
import {ImageActionMenu} from "./primitives";
import {PLAN_ICONS, PLAN_LABELS, getInitials} from "./profile-data";
import {revokeIfBlob, useImageCropUpload} from "./use-image-crop-upload";

const slots = tunepaneProfileVariants();

export interface TunepaneProfileRootProps
  extends ComponentPropsWithRef<"div">, TunepaneProfileVariants {
  user: TunepaneProfileUser;
  editable?: boolean;
  maxBadgeLength?: number;
  classNames?: TunepaneProfileClassNames;
  avatar?: ReactNode;
  badge?: ReactNode;
  verification?: ReactNode;
  subtitle?: ReactNode;
  location?: ReactNode;
  bannerActions?: ReactNode;
  bannerAspectRatio?: number;
  isUploadingAvatar?: boolean;
  isUploadingBanner?: boolean;
  isSavingBadge?: boolean;
  onAvatarChange?: (file: File | null) => void;
  onBannerChange?: (file: File | null) => void;
  onCustomBadgeChange?: (value: string | null) => void;
}
interface ProfileAvatarProps {
  avatarUrl: string | null;
  isDisabled: boolean;
  classes: TunepaneProfileClassNames;
  avatar?: ReactNode;
  displayName: string;
  editable: boolean;
  initials: string;
  isMenuOpen: boolean;
  onDelete: () => void;
  onMenuOpenChange: (isOpen: boolean) => void;
  onPickFile: () => void;
  onPreview: () => void;
}

function ProfileAvatar({
  avatar,
  avatarUrl,
  classes,
  displayName,
  editable,
  initials,
  isDisabled,
  isMenuOpen,
  onDelete,
  onMenuOpenChange,
  onPickFile,
  onPreview,
}: ProfileAvatarProps) {
  const avatarNode = avatar ?? (
    <Avatar className={slots.avatar({className: classes.avatar})}>
      {avatarUrl ? <Avatar.Image alt={displayName} src={avatarUrl} /> : null}
      <Avatar.Fallback>{initials}</Avatar.Fallback>
    </Avatar>
  );

  return (
    <div className="tunepane-profile__portrait" data-slot="tunepane-profile-avatar">
      {avatarUrl ? (
        <Button
          aria-label={`Preview ${displayName} avatar`}
          className="tunepane-profile__preview"
          type="button"
          variant="ghost"
          onPress={onPreview}
        >
          {avatarNode}
        </Button>
      ) : (
        avatarNode
      )}

      {editable ? (
        <div
          className={slots.avatarActions({className: classes.avatarActions})}
          data-visible={isMenuOpen}
        >
          {avatarUrl ? (
            <ImageActionMenu
              ariaLabel="Avatar image actions"
              isDisabled={isDisabled}
              isOpen={isMenuOpen}
              placement="bottom"
              onDelete={onDelete}
              onOpenChange={onMenuOpenChange}
              onReplace={onPickFile}
            />
          ) : (
            <Button isDisabled={isDisabled} size="sm" variant="secondary" onPress={onPickFile}>
              <Camera size={14} />
              Set avatar
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

interface EditablePlanBadgeProps {
  className?: string;
  customBadge: string | null;
  editable: boolean;
  maxBadgeLength: number;
  onCommit: (nextBadge: string | null) => void;
  plan: TunepaneProfilePlan;
}

function EditablePlanBadge({
  className,
  customBadge,
  editable,
  maxBadgeLength,
  onCommit,
  plan,
}: EditablePlanBadgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus({preventScroll: true});
    inputRef.current?.select();
    if (inputRef.current) inputRef.current.scrollLeft = 0;
  }, [isEditing]);

  if (plan === "free") return null;

  const defaultLabel = PLAN_LABELS[plan];
  const activeText = plan === "pro" ? customBadge?.trim() || defaultLabel : defaultLabel;
  const PlanIcon = PLAN_ICONS[plan];

  const startEditing = () => {
    if (!editable || plan !== "pro") return;
    setDraft(activeText);
    setIsEditing(true);
  };

  const commit = () => {
    const trimmed = draft.trim().slice(0, maxBadgeLength);
    const nextValue = trimmed.length > 0 && trimmed !== defaultLabel ? trimmed : null;

    setIsEditing(false);
    onCommit(nextValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      setIsEditing(false);
    }
  };

  const badgeClass = slots.badge({className});
  const icon = <PlanIcon size={12} />;

  if (isEditing) {
    return (
      <div className={badgeClass}>
        {icon}
        <div className="tunepane-profile__editor">
          <span aria-hidden="true">{draft || defaultLabel}</span>
          <input
            ref={inputRef}
            aria-label="Custom badge text"
            maxLength={maxBadgeLength}
            value={draft}
            onBlur={commit}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
        </div>
      </div>
    );
  }

  const canEdit = editable && plan === "pro";
  const content = (
    <>
      {icon}
      <span className="tunepane-profile__label">{activeText}</span>
    </>
  );

  return (
    <Tooltip delay={0}>
      {canEdit ? (
        <Button className={badgeClass} variant="ghost" onPress={startEditing}>
          {content}
        </Button>
      ) : (
        <Tooltip.Trigger className={badgeClass}>{content}</Tooltip.Trigger>
      )}
      <Tooltip.Content>
        {canEdit
          ? "Click to customize Tunepane Pro badge"
          : `${plan === "pro" ? defaultLabel : "Tunepane " + defaultLabel} Member`}
      </Tooltip.Content>
    </Tooltip>
  );
}

function AvatarPreviewModal({
  avatarUrl,
  displayName,
  isOpen,
  onOpenChange,
}: {
  avatarUrl: string | null;
  displayName: string;
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}) {
  return (
    <Modal isOpen={isOpen} onOpenChange={onOpenChange}>
      <Modal.Backdrop>
        <Modal.Container size="md">
          <Modal.Dialog>
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading>{displayName}</Modal.Heading>
            </Modal.Header>
            <Modal.Body>
              {avatarUrl ? (
                <img alt={displayName} className="tunepane-profile__photo" src={avatarUrl} />
              ) : null}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export function TunepaneProfileRoot({
  user,
  editable = false,
  maxBadgeLength = 20,
  className,
  classNames = {},
  variant,
  children,
  avatar,
  badge,
  verification,
  subtitle = [user.firstName, user.lastName].filter(Boolean).join(" "),
  location = [user.city, user.country].filter(Boolean).join(", "),
  bannerActions,
  bannerAspectRatio,
  isUploadingAvatar = false,
  isUploadingBanner = false,
  isSavingBadge = false,
  onAvatarChange,
  onBannerChange,
  onCustomBadgeChange,
  ...props
}: TunepaneProfileRootProps) {
  const {avatarUrl = null, bannerUrl = null, customBadge = null, displayName, plan = "free"} = user;
  const [bannerMenuOpen, setBannerMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [preview, setPreview] = useState(false);
  const bannerRef = useRef<HTMLDivElement>(null);

  function deliver({file, url}: CropResult, callback?: (file: File) => void) {
    revokeIfBlob(url);
    if (editable) callback?.(file);
  }
  const {
    avatarInputRef,
    bannerInputRef,
    cropState,
    handleCropComplete,
    handleCropOpenChange,
    handleFileChange,
    openAvatarPicker,
    openBannerPicker,
  } = useImageCropUpload({
    bannerRef,
    bannerAspectRatio,
    onAvatarCropped: (result) => deliver(result, onAvatarChange),
    onBannerCropped: (result) => deliver(result, onBannerChange),
  });

  return (
    <ProfileClasses value={classNames}>
      <div
        {...props}
        data-slot="tunepane-profile"
        className={tunepaneProfileVariants({variant}).base({
          className: [classNames.base, className],
        })}
      >
        {!!editable && !!onAvatarChange && (
          <input
            ref={avatarInputRef}
            hidden
            accept="image/png,image/jpeg,image/webp,image/gif"
            aria-label="Upload avatar image"
            type="file"
            onChange={(e) => handleFileChange(e, "avatar")}
          />
        )}
        {!!editable && !!onBannerChange && (
          <input
            ref={bannerInputRef}
            hidden
            accept="image/png,image/jpeg,image/webp,image/gif"
            aria-label="Upload banner image"
            type="file"
            onChange={(e) => handleFileChange(e, "banner")}
          />
        )}
        <Banner
          ref={bannerRef}
          className={slots.banner({className: classNames.banner})}
          dominantColorFrom={bannerUrl ? undefined : avatarUrl}
          gradientSeed={displayName}
          hasImage={Boolean(bannerUrl)}
          radius="none"
        >
          {!!bannerUrl && <Banner.Image showScrim alt={displayName + " banner"} src={bannerUrl} />}
          {!!editable && !!(onBannerChange || bannerActions) && (
            <Banner.Actions isVisible={bannerMenuOpen} showOnHover={Boolean(bannerUrl)}>
              {!!onBannerChange &&
                (bannerUrl ? (
                  <ImageActionMenu
                    ariaLabel="Banner image actions"
                    isDisabled={isUploadingBanner}
                    isOpen={bannerMenuOpen}
                    placement="bottom end"
                    onDelete={() => onBannerChange(null)}
                    onOpenChange={setBannerMenuOpen}
                    onReplace={openBannerPicker}
                  />
                ) : (
                  <Button
                    isDisabled={isUploadingBanner}
                    size="sm"
                    variant="secondary"
                    onPress={openBannerPicker}
                  >
                    <ImagePlus size={14} />
                    Set Header Image
                  </Button>
                ))}
              {bannerActions}
            </Banner.Actions>
          )}
          <Banner.Content className={slots.content({className: classNames.content})}>
            <ProfileAvatar
              avatar={avatar}
              avatarUrl={avatarUrl}
              classes={classNames}
              displayName={displayName}
              editable={!!editable && !!onAvatarChange}
              initials={getInitials(displayName)}
              isDisabled={isUploadingAvatar}
              isMenuOpen={avatarMenuOpen}
              onDelete={() => onAvatarChange?.(null)}
              onMenuOpenChange={setAvatarMenuOpen}
              onPickFile={openAvatarPicker}
              onPreview={() => setPreview(true)}
            />
            <div
              className={slots.identity({className: classNames.identity})}
              data-slot="tunepane-profile-identity"
            >
              <h2 className={slots.name({className: classNames.name})}>
                <span className="tunepane-profile__label" title={displayName}>
                  {displayName}
                </span>
                {!!user.isVerified &&
                  (verification === undefined ? (
                    <span
                      aria-label="Verified artist"
                      className={slots.verification({className: classNames.verification})}
                      role="img"
                    >
                      <Check size={10} strokeWidth={3} />
                    </span>
                  ) : (
                    verification
                  ))}
              </h2>
              {!!subtitle && (
                <p className={slots.subtitle({className: classNames.subtitle})}>{subtitle}</p>
              )}
              {!!location && (
                <p className={slots.location({className: classNames.location})}>{location}</p>
              )}
              {badge === undefined ? (
                <EditablePlanBadge
                  key={plan + ":" + customBadge + ":" + editable}
                  className={classNames.badge}
                  customBadge={customBadge}
                  editable={!!editable && !isSavingBadge && !!onCustomBadgeChange}
                  maxBadgeLength={maxBadgeLength}
                  plan={plan}
                  onCommit={(value) => onCustomBadgeChange?.(value)}
                />
              ) : (
                badge
              )}
            </div>
          </Banner.Content>
        </Banner>
        {children}
        <AvatarPreviewModal
          avatarUrl={avatarUrl}
          displayName={displayName}
          isOpen={preview}
          onOpenChange={setPreview}
        />
        {!!editable && !!cropState.src && (
          <ImageCrop
            aspectRatio={cropState.aspectRatio}
            fileName={cropState.target}
            isOpen={cropState.isOpen}
            maxHeight={cropState.target === "avatar" ? 800 : 500}
            maxWidth={cropState.target === "avatar" ? 800 : 2400}
            shape={cropState.target === "avatar" ? "round" : "rect"}
            src={cropState.src}
            title={cropState.target === "avatar" ? "Crop avatar" : "Crop header image"}
            onCropComplete={handleCropComplete}
            onOpenChange={handleCropOpenChange}
          />
        )}
      </div>
    </ProfileClasses>
  );
}
TunepaneProfileRoot.displayName = "HeroUI.TunepaneProfile";
