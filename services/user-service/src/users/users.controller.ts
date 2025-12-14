import {
    Controller,
    Get,
    Put,
    Post,
    Body,
    Param,
    UseGuards,
    Req,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { UsersService } from './users.service';
import {
    UpdateUserDto,
    CreateOrganizationDto,
    UpdateOrganizationDto,
} from './dto/users.dto';

@Controller()
export class UsersController {
    constructor(private usersService: UsersService) { }

    /**
     * Get current user profile
     */
    @Get('users/profile')
    @UseGuards(AuthGuard('jwt'))
    async getProfile(@Req() req) {
        return await this.usersService.getUserProfile(req.user.id);
    }

    /**
     * Update current user profile
     */
    @Put('users/profile')
    @UseGuards(AuthGuard('jwt'))
    async updateProfile(@Req() req, @Body() updateDto: UpdateUserDto) {
        return await this.usersService.updateUserProfile(req.user.id, updateDto);
    }

    /**
     * Get user by ID (admin only - simplified for now)
     */
    @Get('users/:id')
    @UseGuards(AuthGuard('jwt'))
    async getUserById(@Param('id') id: string) {
        return await this.usersService.getUserById(id);
    }

    /**
     * List all organizations
     */
    @Get('organizations')
    @UseGuards(AuthGuard('jwt'))
    async listOrganizations() {
        return await this.usersService.listOrganizations();
    }

    /**
     * Create organization
     */
    @Post('organizations')
    @UseGuards(AuthGuard('jwt'))
    async createOrganization(@Body() createDto: CreateOrganizationDto) {
        return await this.usersService.createOrganization(createDto);
    }

    /**
     * Update organization
     */
    @Put('organizations/:id')
    @UseGuards(AuthGuard('jwt'))
    async updateOrganization(
        @Param('id') id: string,
        @Body() updateDto: UpdateOrganizationDto,
    ) {
        return await this.usersService.updateOrganization(id, updateDto);
    }
}
