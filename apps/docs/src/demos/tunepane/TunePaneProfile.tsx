"use client";

import type {TunePanePlan, TunePaneProfileUser} from "./shared/profile-data";
import type {KeyboardEvent} from "react";

import {Avatar, Banner, Button, ImageCrop, Modal, Tooltip} from "@heroui/react";
import {Camera, ImagePlus, Pencil} from "lucide-react";
import {useCallback, useEffect, useMemo, useRef, useState} from "react";
import {cn} from "tailwind-variants";

import {ImageActionMenu} from "./shared/primitives";
import {
  DEFAULT_TUNEPANE_AVATAR,
  DEFAULT_TUNEPANE_BANNER,
  EMPTY_PROFILE_USER,
  MOCK_PROFILE_USER,
  PLAN_ICONS,
  PLAN_LABELS,
  getInitials,
} from "./shared/profile-data";
import {revokeIfBlob, useImageCropUpload} from "./shared/use-image-crop-upload";

export {DEFAULT_TUNEPANE_AVATAR, DEFAULT_TUNEPANE_BANNER};
export type {TunePanePlan, TunePaneProfileUser};

export interface TunePaneProfileProps {
  editable?: boolean;
  maxBadgeLength?: number;
  mockData?: boolean;
  onAction?: (action: string) => void;
  onAvatarChange?: (url: string | null) => void;
  onBannerChange?: (url: string | null) => void;
  onCustomBadgeChange?: (badge: string | null) => void;
  user?: TunePaneProfileUser;
}

function useSyncedOverride<T>(propValue: T, syncKey: string | T = propValue) {
  const [override, setOverride] = useState<{key: string | T; value: T} | null>(null);
  const value = override && override.key === syncKey ? override.value : propValue;
  const setValue = useCallback((next: T) => setOverride({key: syncKey, value: next}), [syncKey]);

  return [value, setValue] as const;
}

interface ProfileAvatarProps {
  avatarUrl: string | null;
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
  avatarUrl,
  displayName,
  editable,
  initials,
  isMenuOpen,
  onDelete,
  onMenuOpenChange,
  onPickFile,
  onPreview,
}: ProfileAvatarProps) {
  const avatarNode = (
    <Avatar
      className={cn(
        "size-36 rounded-full ring-2 ring-white/25 [--avatar-radius:9999px] sm:size-44",
        editable && "transition-[filter] duration-150 group-hover/avatar:brightness-75",
      )}
    >
      {avatarUrl ? <Avatar.Image alt={displayName} src={avatarUrl} /> : null}
      <Avatar.Fallback className="text-3xl font-semibold sm:text-4xl">{initials}</Avatar.Fallback>
    </Avatar>
  );

  return (
    <div className="group/avatar relative shrink-0">
      {avatarUrl ? (
        <button
          aria-label={`Preview ${displayName} avatar`}
          className="block cursor-pointer rounded-full focus-visible:outline-2 focus-visible:outline-focus"
          type="button"
          onClick={onPreview}
        >
          {avatarNode}
        </button>
      ) : (
        <div className="rounded-full">{avatarNode}</div>
      )}

      {editable ? (
        <div
          className={cn(
            "absolute inset-x-0 bottom-2 z-20 flex justify-center transition-opacity duration-150",
            isMenuOpen
              ? "pointer-events-auto opacity-100"
              : "pointer-events-none opacity-0 group-focus-within/avatar:pointer-events-auto group-focus-within/avatar:opacity-100 group-hover/avatar:pointer-events-auto group-hover/avatar:opacity-100",
          )}
        >
          {avatarUrl ? (
            <ImageActionMenu
              ariaLabel="Avatar image actions"
              isOpen={isMenuOpen}
              placement="bottom"
              onDelete={onDelete}
              onOpenChange={onMenuOpenChange}
              onReplace={onPickFile}
            />
          ) : (
            <Button size="sm" variant="secondary" onPress={onPickFile}>
              <Camera className="size-3.5" />
              Set avatar
            </Button>
          )}
        </div>
      ) : null}
    </div>
  );
}

interface EditablePlanBadgeProps {
  customBadge: string | null;
  editable: boolean;
  maxBadgeLength: number;
  onCommit: (nextBadge: string | null) => void;
  plan: TunePanePlan;
}

function EditablePlanBadge({
  customBadge,
  editable,
  maxBadgeLength,
  onCommit,
  plan,
}: EditablePlanBadgeProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isEditing) return;
    inputRef.current?.focus();
    inputRef.current?.select();
  }, [isEditing]);

  if (plan === "free") return null;

  const defaultLabel = PLAN_LABELS[plan];
  const activeText = customBadge?.trim() || defaultLabel;
  const PlanIcon = PLAN_ICONS[plan];

  const startEditing = () => {
    if (!editable || plan !== "pro") return;
    setDraft(customBadge ?? defaultLabel);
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

  return (
    <div className="mt-1.5 inline-flex items-center gap-1 bg-black/75 px-1.5 py-1 text-[10px] leading-none font-bold tracking-wider text-white uppercase">
      <PlanIcon aria-hidden="true" className="size-3 shrink-0" />
      {isEditing ? (
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            aria-label="Custom badge text"
            className="w-28 rounded-xs border border-white/40 bg-black/70 px-1 text-[10px] leading-4 font-bold text-white uppercase outline-none focus:border-white"
            maxLength={maxBadgeLength}
            type="text"
            value={draft}
            onBlur={commit}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleKeyDown}
          />
          <span className="text-[10px] leading-none font-normal text-white/75 tabular-nums">
            {draft.length}/{maxBadgeLength}
          </span>
        </div>
      ) : editable && plan === "pro" ? (
        <Tooltip delay={0}>
          <Button
            className="h-auto min-h-0 gap-1 rounded-none px-0 text-[10px] leading-none font-bold tracking-wider text-white uppercase hover:opacity-80"
            size="sm"
            variant="ghost"
            onPress={startEditing}
          >
            <span>{activeText}</span>
            <Pencil aria-hidden="true" className="size-2.5 opacity-70" />
          </Button>
          <Tooltip.Content>Click to customize badge (max {maxBadgeLength} chars)</Tooltip.Content>
        </Tooltip>
      ) : (
        <span>{activeText}</span>
      )}
    </div>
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
            <Modal.Body className="flex items-center justify-center p-5">
              {avatarUrl ? (
                <img
                  alt={displayName}
                  className="aspect-square max-h-[70vh] w-full max-w-[440px] rounded-xl object-cover"
                  src={avatarUrl}
                />
              ) : null}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}

export function TunePaneProfile({
  editable = true,
  maxBadgeLength = 20,
  mockData = true,
  onAction,
  onAvatarChange,
  onBannerChange,
  onCustomBadgeChange,
  user,
}: TunePaneProfileProps) {
  const resolvedUser = useMemo(
    () => user ?? (mockData ? MOCK_PROFILE_USER : EMPTY_PROFILE_USER),
    [mockData, user],
  );
  const plan = resolvedUser.plan ?? "free";
  const badgeSyncKey = `${plan}:${resolvedUser.customBadge ?? ""}`;

  const [avatarUrl, setAvatarUrl] = useSyncedOverride<string | null>(
    resolvedUser.avatarUrl ?? null,
  );
  const [bannerUrl, setBannerUrl] = useSyncedOverride<string | null>(
    resolvedUser.bannerUrl ?? null,
  );
  const [customBadge, setCustomBadge] = useSyncedOverride<string | null>(
    resolvedUser.customBadge ?? null,
    badgeSyncKey,
  );

  const [bannerMenuOpen, setBannerMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [isAvatarPreviewOpen, setIsAvatarPreviewOpen] = useState(false);

  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => () => revokeIfBlob(avatarUrl), [avatarUrl]);
  useEffect(() => () => revokeIfBlob(bannerUrl), [bannerUrl]);

  const handleAvatarCropped = useCallback(
    (url: string) => {
      setAvatarUrl(url);
      onAvatarChange?.(url);
      onAction?.("Update avatar image");
    },
    [onAction, onAvatarChange, setAvatarUrl],
  );

  const handleBannerCropped = useCallback(
    (url: string) => {
      setBannerUrl(url);
      onBannerChange?.(url);
      onAction?.("Update banner image");
    },
    [onAction, onBannerChange, setBannerUrl],
  );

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
    onAvatarCropped: handleAvatarCropped,
    onBannerCropped: handleBannerCropped,
  });

  const handleDeleteAvatar = useCallback(() => {
    setAvatarUrl(null);
    setAvatarMenuOpen(false);
    onAvatarChange?.(null);
    onAction?.("Delete avatar image");
  }, [onAction, onAvatarChange, setAvatarUrl]);

  const handleDeleteBanner = useCallback(() => {
    setBannerUrl(null);
    setBannerMenuOpen(false);
    onBannerChange?.(null);
    onAction?.("Delete banner image");
  }, [onAction, onBannerChange, setBannerUrl]);

  const handleCommitBadge = useCallback(
    (nextValue: string | null) => {
      setCustomBadge(nextValue);
      onCustomBadgeChange?.(nextValue);
      onAction?.(nextValue ? `Update badge: ${nextValue}` : "Reset badge");
    },
    [onAction, onCustomBadgeChange, setCustomBadge],
  );

  const fullName = [resolvedUser.firstName, resolvedUser.lastName].filter(Boolean).join(" ");
  const location = [resolvedUser.city, resolvedUser.country].filter(Boolean).join(", ");
  const initials = getInitials(resolvedUser.displayName);

  return (
    <div className="w-full overflow-hidden rounded-xl border border-border bg-surface text-foreground">
      <input
        ref={avatarInputRef}
        accept="image/*"
        aria-label="Upload avatar image"
        className="hidden"
        type="file"
        onChange={(event) => handleFileChange(event, "avatar")}
      />
      <input
        ref={bannerInputRef}
        accept="image/*"
        aria-label="Upload banner image"
        className="hidden"
        type="file"
        onChange={(event) => handleFileChange(event, "banner")}
      />

      <Banner
        ref={bannerRef}
        dominantColorFrom={bannerUrl ? undefined : avatarUrl}
        gradientSeed={resolvedUser.displayName}
        hasImage={Boolean(bannerUrl)}
        radius="none"
        size="md"
      >
        {bannerUrl ? (
          <Banner.Image showScrim alt={`${resolvedUser.displayName} banner`} src={bannerUrl} />
        ) : null}

        {editable ? (
          bannerUrl ? (
            <Banner.Actions showOnHover isVisible={bannerMenuOpen}>
              <ImageActionMenu
                ariaLabel="Banner image actions"
                isOpen={bannerMenuOpen}
                placement="bottom end"
                onDelete={handleDeleteBanner}
                onOpenChange={setBannerMenuOpen}
                onReplace={openBannerPicker}
              />
            </Banner.Actions>
          ) : (
            <Banner.Actions>
              <Button size="sm" variant="secondary" onPress={openBannerPicker}>
                <ImagePlus className="size-3.5" />
                Set Header Image
              </Button>
            </Banner.Actions>
          )
        ) : null}

        <Banner.Content className="items-center gap-5 p-5 sm:gap-7 sm:p-7">
          <ProfileAvatar
            avatarUrl={avatarUrl}
            displayName={resolvedUser.displayName}
            editable={editable}
            initials={initials}
            isMenuOpen={avatarMenuOpen}
            onDelete={handleDeleteAvatar}
            onMenuOpenChange={setAvatarMenuOpen}
            onPickFile={openAvatarPicker}
            onPreview={() => setIsAvatarPreviewOpen(true)}
          />

          <div className="flex min-w-0 flex-col items-start text-white">
            <h2 className="max-w-full truncate bg-black/80 px-2 py-0.5 text-2xl leading-tight font-bold tracking-tight text-white">
              {resolvedUser.displayName}
            </h2>
            {fullName ? (
              <p className="max-w-full truncate bg-black/80 px-2 py-0.5 text-base leading-snug font-medium text-neutral-300">
                {fullName}
              </p>
            ) : null}
            {location ? (
              <p className="mt-1 max-w-full truncate bg-black/80 px-2 py-0.5 text-base leading-snug font-medium text-neutral-300">
                {location}
              </p>
            ) : null}

            <EditablePlanBadge
              key={badgeSyncKey}
              customBadge={customBadge}
              editable={editable}
              maxBadgeLength={maxBadgeLength}
              plan={plan}
              onCommit={handleCommitBadge}
            />
          </div>
        </Banner.Content>
      </Banner>

      <AvatarPreviewModal
        avatarUrl={avatarUrl}
        displayName={resolvedUser.displayName}
        isOpen={isAvatarPreviewOpen}
        onOpenChange={setIsAvatarPreviewOpen}
      />

      <ImageCrop
        aspectRatio={cropState.aspectRatio}
        fileName={cropState.target}
        isOpen={cropState.isOpen}
        shape={cropState.target === "avatar" ? "round" : "rect"}
        src={cropState.src}
        title={cropState.target === "avatar" ? "Crop avatar" : "Crop header image"}
        onCropComplete={handleCropComplete}
        onOpenChange={handleCropOpenChange}
      />
    </div>
  );
}
