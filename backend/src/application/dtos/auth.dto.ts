export interface RegisterInputDto {
  name: string;
  email: string;
  password: string;
}

export interface LoginInputDto {
  email: string;
  password: string;
}

export interface AuthUserDto {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
}

export interface AuthResponseDto {
  token: string;
  user: AuthUserDto;
}
