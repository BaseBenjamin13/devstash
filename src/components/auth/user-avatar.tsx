import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface UserAvatarProps {
  name: string | null;
  email?: string | null;
  image: string | null;
  className?: string;
}

// "Brad Traversy" → "BT", "Cher" → "C"; falls back to the email's first letter.
export function getInitials(name: string | null, email?: string | null): string {
  const parts = (name ?? "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return (email?.[0] ?? "?").toUpperCase();
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : "";
  return (first + last).toUpperCase();
}

export function UserAvatar({ name, email, image, className }: UserAvatarProps) {
  return (
    <Avatar className={className}>
      {image && <AvatarImage src={image} alt={name ?? "User avatar"} />}
      <AvatarFallback className="bg-secondary text-xs font-medium text-secondary-foreground">
        {getInitials(name, email)}
      </AvatarFallback>
    </Avatar>
  );
}
