#!/bin/bash
REMOTE_HOST="201.58.250.228"
REMOTE_USER="root"
REMOTE_PATH="/var/www/website/out/"
LOCAL_PATH="$(pwd)/out/."


scp -r $LOCAL_PATH $REMOTE_USER@$REMOTE_HOST:$REMOTE_PATH