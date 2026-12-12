import { validate } from 'class-validator';
import { CreateUserDto } from './create-user.dto';
// import exp from 'constants';

describe('CreateUserDto', () => {
  let dto = new CreateUserDto();

  beforeEach(() => {
    dto = new CreateUserDto();
    dto.email = 'test@test.com';
    dto.name = 'Rita';
    dto.password = '123456A#';
  });

  it('2+2=4', () => {
    expect(2).toBe(2); // Assertion
  });

  it('should validate complete valid data', async () => {
    // Arrange
    // Act
    const errors = await validate(dto);
    // Assert
    expect(errors.length).toBe(0);
  });

  it('should fail on invalid email', async () => {
    // Arrange -> create some test scenario.
    dto.email = 'test';
    // Act -> perform some operation.
    const errors = await validate(dto);
    // Assert -> verify if the preconditions or whatever we assumed to be actually has happened.
    expect(errors.length).toBeGreaterThan(0);
    expect(errors[0].property).toBe('email');
    expect(errors[0].constraints).toHaveProperty('isEmail');
  });

  // Testing password
  const testPassword = async (password: string, message: string) => {
    dto.password = password;
    const errors = await validate(dto);
    const passwordError = errors.find((error) => error.property === 'password');
    expect(passwordError).not.toBeUndefined();
    const messages = Object.values(passwordError?.constraints ?? {});
    expect(messages).toContain(message);
  };

  // 1) At least 1 uppercase letter
  // 2) At least 1 number
  // 3) At least 1 special character
  it('should fail without 1 uppercase letter', async () => {
    await testPassword(
      'abcdef',
      'Password must contain at least 1 uppercase letter',
    );
  });

  it('should fail without at least 1 number', async () => {
    await testPassword('abdefaA', 'Password must contain at least 1 number');
  });

  it('should fail without at least 1 special character', async () => {
    await testPassword(
      'abdefaA1',
      'Password must contain at least 1 special character',
    );
  });
});

// constraints is an object

// Arrange -> create some test scenario.
// Act -> perform some operation.
// Assert -> verify if the preconditions or whatever we assumed to be actually has happened.
